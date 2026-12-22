import { defineRouting } from "next-intl/routing";

/*
 * Every page lives under its language: /ar/… (default) and /en/….
 *  - localeDetection: false: the language comes from the address only (no guessing from the browser's
 *    Accept-Language), so search engines always see the same page for the same URL. The bare "/" is sent to
 *    /ar by src/proxy.ts with a permanent 308 (or to /en, temporarily, when the visitor's NEXT_LOCALE cookie says so).
 *  - alternateLinks: false: no `Link:` hreflang header from the middleware; each page's <head> carries the
 *    hreflang pair (ar-EG, en-EG, x-default → /ar) from lib/meta/seo-host.ts, so there is one source only.
 */
export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  localeDetection: false,
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];

export const isRtl = (locale: string) => locale === "ar";
