import "server-only";

import { api } from "@/lib/connection/api-client";

export async function adminLoginService(credentials: LoginCredentials) {
  return api.post<AdminLoginResponse>("/auth/admin/login", {
    json: credentials,
    auth: false,
  });
}

export async function refreshTokensService(refreshToken: string) {
  return api.post<AuthTokens>("/auth/refresh", {
    json: { refreshToken },
    auth: false,
  });
}

export async function logoutService(refreshToken: string) {
  return api.post("/auth/logout", { json: { refreshToken }, auth: false });
}

/** Store sign-in: any active account (customers, and staff buying from the store) */
export async function customerLoginService(credentials: LoginCredentials) {
  return api.post<AdminLoginResponse>("/auth/login", {
    json: credentials,
    auth: false,
  });
}
