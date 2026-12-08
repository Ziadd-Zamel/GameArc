import "server-only";

import { cookies } from "next/headers";
import { getToken, type JWT } from "next-auth/jwt";
import { cache } from "react";

/**
 * The signed-in admin's session token, decoded from the cookie once per request.
 *
 * It never refreshes the access token: only the NextAuth route can write the cookie, and the API
 * treats a reused refresh token as theft. Refreshing happens in the jwt callback (see src/auth.ts),
 * kept ahead of expiry by the SessionProvider poll and by the proxy's /refresh redirect.
 */
export const getSessionToken = cache(async (): Promise<JWT | null> => {
  const cookieStore = await cookies();
  const secureCookie = cookieStore
    .getAll()
    .some((c) => c.name.startsWith("__Secure-next-auth.session-token"));

  const token = await getToken({
    // getToken reads `cookies` (getAll) and `headers`; empty headers stop it falling back to a Bearer header
    req: {
      cookies: cookieStore,
      headers: new Headers(),
    } as unknown as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie,
  });

  if (!token || token.error || !token.accessToken) return null;
  return token;
});

/** The admin session, or null when there is none or it is not an admin. Use it to guard server actions. */
export async function getAdminSession() {
  const token = await getSessionToken();
  if (!token || token.role !== "ADMIN" || !token.id) return null;
  return { userId: token.id, accessToken: token.accessToken as string };
}
