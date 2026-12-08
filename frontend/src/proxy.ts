import { type NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { PROXY_EXPIRY_MARGIN_MS } from "@/lib/auth/constants";

const intl = createIntlMiddleware(routing);

/** Pages reachable without a session. Everything else in the dashboard needs one. */
const PUBLIC_PATHS = ["/login"];

/** Renews an expiring access token through NextAuth, then returns to the page (see app/[locale]/(auth)/refresh). */
const REFRESH_PATH = "/refresh";

function splitLocale(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  const hasLocale = (routing.locales as readonly string[]).includes(first);
  return {
    locale: hasLocale ? first : routing.defaultLocale,
    path: `/${(hasLocale ? rest : [first, ...rest]).filter(Boolean).join("/")}`,
  };
}

export default async function proxy(request: NextRequest) {
  const { locale, path } = splitLocale(request.nextUrl.pathname);
  const isPublic = PUBLIC_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  // A session whose refresh failed is as good as none
  const signedIn = Boolean(token?.accessToken) && !token?.error && token?.role === "ADMIN";

  if (!signedIn && !isPublic) {
    const url = new URL(`/${locale}/login`, request.url);
    if (path !== "/") url.searchParams.set("callbackUrl", `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  if (signedIn && isPublic) {
    return NextResponse.redirect(new URL(`/${locale}`, request.url));
  }

  // The proxy cannot rotate the refresh token safely (NextAuth owns the cookie and the API treats a
  // reused refresh token as theft), so a page about to render with a dead token goes through /refresh.
  const expiring = (token?.accessTokenExpires ?? 0) - Date.now() < PROXY_EXPIRY_MARGIN_MS;
  if (signedIn && expiring && path !== REFRESH_PATH && request.method === "GET") {
    const url = new URL(`/${locale}${REFRESH_PATH}`, request.url);
    url.searchParams.set("callbackUrl", `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  return intl(request);
}

export const config = {
  // Skip Next internals, the NextAuth API and files with an extension (images, favicon)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
