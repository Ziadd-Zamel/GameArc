import "server-only";

import { cookies, headers } from "next/headers";
import {
  ACCESS_COOKIE,
  expiredCookies,
  REFRESH_COOKIE,
  refreshTokens,
  sessionCookies,
  SHOPPER_COOKIE,
  shopperCookie,
  shouldEndSession,
} from "./tokens";

/**
 * Reading and writing the customer's session cookies on the server. Reads work everywhere on the server;
 * `saveSession` / `endSession` only in Server Actions and Route Handlers (Next refuses cookie writes while a
 * Server Component renders, which is why the proxy renews tokens before pages render).
 */

export async function getAccessToken() {
  return (await cookies()).get(ACCESS_COOKIE)?.value;
}

export async function getRefreshToken() {
  return (await cookies()).get(REFRESH_COOKIE)?.value;
}

/** Whether a session cookie exists (not whether it is still valid: the API decides that) */
export async function hasSession() {
  const store = await cookies();
  return store.has(ACCESS_COOKIE) || store.has(REFRESH_COOKIE);
}

export async function saveSession(tokens: AuthTokens) {
  const store = await cookies();
  for (const c of sessionCookies(tokens)) store.set(c);
}

/** Keeps the header's cookie in step with the customer (written only when it changes: a write refreshes the page) */
export async function rememberShopper(user: Pick<Customer, "name" | "email"> | null) {
  const store = await cookies();
  const next = user ? shopperCookie(user) : null;
  if (next && store.get(next.name)?.value !== next.value) store.set(next);
  if (!next && store.has(SHOPPER_COOKIE)) store.delete(SHOPPER_COOKIE);
}

export async function endSession() {
  const store = await cookies();
  for (const c of expiredCookies()) store.set(c);
}

/**
 * Renews the session from the refresh cookie and saves the new pair (actions only). Returns the new access token,
 * or null when the session is over (its cookies are then removed).
 */
export async function renewSession(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;
  const res = await refreshTokens(refreshToken, await headers());
  if (res.ok) {
    await saveSession(res.data);
    return res.data.accessToken;
  }
  if (shouldEndSession(res)) await endSession();
  return null;
}
