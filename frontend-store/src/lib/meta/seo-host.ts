import { storeUrl } from "@/config/site";
import { routing } from "@/i18n/routing";

/*
 * Full addresses for search engines and link previews. Every public page lives under both languages
 * (/ar/privacy and /en/privacy); Arabic is the default.
 */

/** Absolute URL of a page in one language: absoluteUrl("ar", "privacy") → https://gamearck.com/ar/privacy */
export function absoluteUrl(locale: string, path = "") {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return `${storeUrl}/${locale}${clean ? `/${clean}` : ""}`;
}

/** The address of one page of a list: page 2 and on are pages of their own */
export const pagedUrl = (url: string, page: number) => (page > 1 ? `${url}?page=${page}` : url);

/** hreflang links pairing the Arabic and English versions of a page (Egypt), plus the default */
export function hreflangLanguages(path = "") {
  return {
    "ar-EG": absoluteUrl("ar", path),
    "en-EG": absoluteUrl("en", path),
    "x-default": absoluteUrl(routing.defaultLocale, path),
  };
}

/** Open Graph locale names */
export const ogLocale = (locale: string) => (locale === "ar" ? "ar_EG" : "en_EG");
