import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import {
  ACCESS_COOKIE,
  expiredCookies,
  needsRenewal,
  REFRESH_COOKIE,
  refreshTokens,
  sessionCookies,
  SHOPPER_COOKIE,
  shouldEndSession,
} from "@/lib/auth/tokens";

const intl = createIntlMiddleware(routing);

/**
 * 1. Keeps the customer's session alive: when the access token is missing or about to expire and a refresh token
 *    exists, renews both before the page renders (Server Components can read cookies but not write them).
 *    The new cookies go on the request, so this render already uses them, and on the response for the browser.
 * 2. Picks the visitor's language and keeps it in the address (/ar, /en). The bare "/" goes to /ar with a permanent
 *    308 (what search engines and new visitors get); only a visitor whose NEXT_LOCALE cookie says "en" (set by
 *    next-intl once they used /en) goes to /en, with a temporary 307, since that answer is theirs alone.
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

  // The session ran out on its own: the header must not say signed in
  if (!refreshToken && !request.cookies.has(ACCESS_COOKIE) && request.cookies.has(SHOPPER_COOKIE))
    cookies = expiredCookies();

  const response = request.nextUrl.pathname === "/" ? rootRedirect(request) : intl(request);
  if (cookies) {
    for (const c of cookies) response.cookies.set(c);
    // This answer carries the customer's tokens: no shared cache (CDN, proxy) may keep it
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}

/** "/" → /ar (308, permanent) for everyone; → /en (307) when the visitor chose English before */
function rootRedirect(request: NextRequest) {
  const english = request.cookies.get("NEXT_LOCALE")?.value === "en";
  const url = request.nextUrl.clone();
  url.pathname = english ? "/en" : `/${routing.defaultLocale}`;
  const response = NextResponse.redirect(url, english ? 307 : 308);
  // The answer depends on the cookie: browsers and shared caches must ask again
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // Skip Next internals, API routes and files with an extension (images, favicon)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
