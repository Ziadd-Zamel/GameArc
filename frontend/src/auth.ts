import type { AuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { REFRESH_MARGIN_MS } from "@/lib/auth/constants";
import {
  adminLoginService,
  customerLoginService,
  logoutService,
  refreshTokensService,
} from "@/lib/services/auth.service";
import { accessTokenExpiry } from "@/lib/utils/access-token-expiry";

/**
 * The API rotates refresh tokens and treats a reused one as theft (it ends every session).
 * Several requests can hit the jwt callback at once, so share one refresh per token.
 */
const inflightRefresh = new Map<string, Promise<JWT>>();

async function refreshSession(token: JWT): Promise<JWT> {
  const key = token.refreshToken;
  if (!key) return { ...token, error: "RefreshAccessTokenError" };

  const existing = inflightRefresh.get(key);
  if (existing) return existing;

  const job = refreshTokensService(key)
    .then((res): JWT => {
      if (!res.ok) return { ...token, accessToken: undefined, error: "RefreshAccessTokenError" };
      const { accessToken, refreshToken } = res.data;
      return {
        ...token,
        accessToken,
        refreshToken,
        accessTokenExpires: accessTokenExpiry(accessToken),
        error: undefined,
      };
    })
    .finally(() => setTimeout(() => inflightRefresh.delete(key), 10_000));

  inflightRefresh.set(key, job);
  return job;
}

export const authOptions: AuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 }, // matches the API refresh token lifetime
  pages: { signIn: "/login", error: "/login" },

  providers: [
    CredentialsProvider({
      id: "admin-login",
      name: "Admin login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const res = await adminLoginService({ email: credentials.email, password: credentials.password });
        // NextAuth hands this message to signIn() as result.error, so the form shows the backend message
        if (!res.ok) throw new Error(res.message);
        const { user, accessToken, refreshToken } = res.data;
        return { ...user, name: user.name ?? user.email, accessToken, refreshToken };
      },
    }),
    CredentialsProvider({
      id: "customer-login",
      name: "Store login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const res = await customerLoginService({ email: credentials.email, password: credentials.password });
        if (!res.ok) throw new Error(res.message);
        const { user, accessToken, refreshToken } = res.data;
        return { ...user, name: user.name ?? user.email, accessToken, refreshToken };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        return {
          ...token,
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: accessTokenExpiry(user.accessToken),
        };
      }

      if (token.error) return token;
      if (Date.now() < (token.accessTokenExpires ?? 0) - REFRESH_MARGIN_MS) return token;
      return refreshSession(token);
    },

    async session({ session, token }) {
      session.user = {
        id: token.id,
        name: token.name ?? "",
        email: token.email ?? "",
        phone: token.phone ?? null,
        role: token.role,
      };
      session.accessToken = token.accessToken;
      session.error = token.error;
      return session;
    },
  },

  events: {
    // Revoke the refresh token on the API too, not only the cookie
    async signOut({ token }) {
      if (token?.refreshToken) await logoutService(token.refreshToken);
    },
  },
};
