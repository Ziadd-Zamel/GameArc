import { apiBaseUrl, DEFAULT_TIMEOUT_MS } from "@/lib/connection/config";
import { failure, fromApiError } from "@/lib/errors/failure";

/**
 * The customer's session: two httpOnly cookies the browser's JavaScript can't read. Used by the proxy (which
 * renews them before pages render) and by server actions. No next/headers here, so the proxy can import it.
 *
 * Customer tokens: access 7 days, refresh 15 days, rotated on every refresh (docs/AUTH_AND_CHECKOUT_API.md).
 */

export const ACCESS_COOKIE = "ga_at";
export const REFRESH_COOKIE = "ga_rt";

/** Renew the access token when it has less than this left, so a page never renders with an expired one */
export const RENEW_BEFORE_MS = 10 * 60 * 1000;
const REFRESH_LIFETIME_S = 15 * 24 * 60 * 60;

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const, // kept when Cashly sends the customer back (a top-level GET)
  path: "/",
};

/** When the JWT expires (ms). Only read for timing: the API verifies the token on every call */
export function expiresAt(jwt: string | undefined): number | null {
  const payload = jwt?.split(".")[1];
  if (!payload) return null;
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: unknown };
    return typeof json.exp === "number" ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function needsRenewal(accessToken: string | undefined) {
  const exp = expiresAt(accessToken);
  return exp === null || exp - Date.now() < RENEW_BEFORE_MS;
}

/** Cookie definitions for a token pair; the access cookie lives exactly as long as its token */
export function sessionCookies({ accessToken, refreshToken }: AuthTokens) {
  const exp = expiresAt(accessToken);
  const accessMaxAge = exp ? Math.max(0, Math.floor((exp - Date.now()) / 1000)) : 60 * 60;
  return [
    { name: ACCESS_COOKIE, value: accessToken, ...base, maxAge: accessMaxAge },
    { name: REFRESH_COOKIE, value: refreshToken, ...base, maxAge: REFRESH_LIFETIME_S },
  ];
}

export const expiredCookies = () => [
  { name: ACCESS_COOKIE, value: "", ...base, maxAge: 0 },
  { name: REFRESH_COOKIE, value: "", ...base, maxAge: 0 },
];

/**
 * One refresh per refresh token at a time in this server process: requests that arrive together share it
 * instead of racing (a second use of a rotated token would end the session as stolen).
 */
const inFlight = new Map<string, Promise<ApiResult<AuthTokens>>>();

export function refreshTokens(refreshToken: string): Promise<ApiResult<AuthTokens>> {
  const running = inFlight.get(refreshToken);
  if (running) return running;
  const next = callRefresh(refreshToken).then((res) => {
    // A new pair is kept briefly so late parallel requests reuse it instead of replaying the rotated token.
    // A failure is dropped at once: network trouble is retried on the next request.
    if (res.ok) setTimeout(() => inFlight.delete(refreshToken), 10_000);
    else inFlight.delete(refreshToken);
    return res;
  });
  inFlight.set(refreshToken, next);
  return next;
}

async function callRefresh(refreshToken: string): Promise<ApiResult<AuthTokens>> {
  try {
    const res = await fetch(`${apiBaseUrl()}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    });
    const payload: unknown = await res.json().catch(() => null);
    if (!res.ok) return fromApiError(res.status, payload, res.headers);
    const { accessToken, refreshToken: next } = payload as AuthTokens;
    return { ok: true, status: res.status, data: { accessToken, refreshToken: next } };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return failure(0, timedOut ? "Refresh timed out" : "Can't reach the API", { kind: timedOut ? "timeout" : "network" });
  }
}

/**
 * What to do with the cookies after a failed refresh. A REFRESH_RACE means another request already rotated the
 * token: keep the cookies, that request sets the new ones. Network trouble: keep them and try next time.
 * Anything else (expired, revoked, reused): the session is over.
 */
export function shouldEndSession(f: ApiFailure) {
  if (f.code === "REFRESH_RACE") return false;
  return f.status === 401 || f.status === 403;
}
