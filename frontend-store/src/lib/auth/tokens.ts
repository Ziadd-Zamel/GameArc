import { clientIpHeaders } from "@/lib/connection/client-ip";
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
/**
 * The signed-in customer's initial, no token: the one cookie the page may read. Pages are cached for everyone, so
 * the script in [locale]/layout.tsx uses it to show the header signed in from the first paint.
 */
export const SHOPPER_COOKIE = "ga_me";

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

export const shopperCookie = ({ name, email }: Pick<Customer, "name" | "email">) => ({
  name: SHOPPER_COOKIE,
  value: [...(name?.trim() || email).toUpperCase()][0] ?? "",
  ...base,
  httpOnly: false,
  maxAge: 365 * 24 * 60 * 60, // removed with the session
});

export const expiredCookies = () => [
  { name: ACCESS_COOKIE, value: "", ...base, maxAge: 0 },
  { name: REFRESH_COOKIE, value: "", ...base, maxAge: 0 },
  { name: SHOPPER_COOKIE, value: "", ...base, httpOnly: false, maxAge: 0 },
];

/**
 * One refresh per refresh token at a time in this server process: requests that arrive together share it
 * instead of racing (a second use of a rotated token would end the session as stolen).
 */
const inFlight = new Map<string, Promise<ApiResult<AuthTokens>>>();

/** `requestHeaders`: the shopper's request, so the API's rate limits see the shopper's IP (client-ip.ts) */
export function refreshTokens(refreshToken: string, requestHeaders: Headers): Promise<ApiResult<AuthTokens>> {
  const running = inFlight.get(refreshToken);
  if (running) return running;
  const next = callRefresh(refreshToken, clientIpHeaders(requestHeaders)).then((res) => {
    // A new pair is kept briefly so late parallel requests reuse it instead of replaying the rotated token.
    // A busy or unreachable API (429, 5xx, network) is kept a few seconds too, so every request doesn't ask again
    // and keep the customer rate-limited; other failures are dropped at once.
    setTimeout(() => inFlight.delete(refreshToken), res.ok ? 10_000 : holdFailureMs(res));
    return res;
  });
  inFlight.set(refreshToken, next);
  return next;
}

/** How long to reuse a failed refresh: the API's Retry-After for a 429 (up to 30s), 5s for 5xx or network trouble */
function holdFailureMs(f: ApiFailure) {
  if (f.status === 429) return Math.min(Math.max(f.retryAfter ?? 5, 1), 30) * 1000;
  if (f.status === 0 || f.status >= 500) return 5_000;
  return 0;
}

async function callRefresh(
  refreshToken: string,
  ipHeaders: Record<string, string>,
): Promise<ApiResult<AuthTokens>> {
  try {
    const res = await fetch(`${apiBaseUrl()}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", ...ipHeaders },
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
    return failure(0, timedOut ? "Refresh timed out" : "Can't reach the API", {
      kind: timedOut ? "timeout" : "network",
    });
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
