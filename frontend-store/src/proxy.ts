import createIntlMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import {
  ACCESS_COOKIE,
  expiredCookies,
  needsRenewal,
  REFRESH_COOKIE,
  refreshTokens,
  sessionCookies,
  shouldEndSession,
} from "@/lib/auth/tokens";

const intl = createIntlMiddleware(routing);

/**
 * 1. Keeps the customer's session alive: when the access token is missing or about to expire and a refresh token
 *    exists, renews both before the page renders (Server Components can read cookies but not write them).
 *    The new cookies go on the request, so this render already uses them, and on the response for the browser.
 * 2. Picks the visitor's language and keeps it in the address (/ar, /en).
 */
export default async function proxy(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  let cookies: ReturnType<typeof sessionCookies> | null = null;

  if (refreshToken && needsRenewal(request.cookies.get(ACCESS_COOKIE)?.value)) {
    const res = await refreshTokens(refreshToken, request.headers);
    if (res.ok) cookies = sessionCookies(res.data);
    else if (shouldEndSession(res)) cookies = expiredCookies();
    for (const c of cookies ?? []) {
      if (c.maxAge > 0) request.cookies.set(c.name, c.value);
      else request.cookies.delete(c.name);
    }
  }

  const response = intl(request);
  if (cookies) {
    for (const c of cookies) response.cookies.set(c);
    // This answer carries the customer's tokens: no shared cache (CDN, proxy) may keep it
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}

export const config = {
  // Skip Next internals, API routes and files with an extension (images, favicon)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
