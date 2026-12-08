import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    phone: string | null;
    role: Role;
    accessToken: string;
    refreshToken: string;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
      role: Role;
    } & Omit<DefaultSession["user"], "name" | "email">;
    accessToken?: string;
    error?: "RefreshAccessTokenError";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    phone: string | null;
    role: Role;
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    error?: "RefreshAccessTokenError";
  }
}
