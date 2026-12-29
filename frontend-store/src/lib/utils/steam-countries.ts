/*
 * The country of a Steam account, for a game sent as a gift. Which countries can be chosen comes from the API
 * (GET /orders/steam-countries); here they only get their name and their place in the list.
 */

/** What the API uses when no country is sent */
export const DEFAULT_STEAM_COUNTRY = "EG";

/** Shown first, in this order: the store's own region, then the countries with the most Steam players */
const FIRST = {
  mena: "EG SA AE KW QA BH OM JO LB IQ PS YE LY TN DZ MA SD TR".split(" "),
  popular: "RU UA IN PK US GB DE FR IT ES NL PL KZ BR CA AU CN JP KR ID".split(" "),
} as const;

/** The everyday name where the official one is too long for a list */
const SHORT: Record<string, { ar: string; en: string }> = {
  SA: { ar: "السعودية", en: "Saudi Arabia" },
  AE: { ar: "الإمارات", en: "UAE" },
  PS: { ar: "فلسطين", en: "Palestine" },
};

export function steamCountryName(code: string, locale: string) {
  return SHORT[code]?.[locale === "ar" ? "ar" : "en"] ?? officialName(code, locale);
}

function officialName(code: string, locale: string) {
  return new Intl.DisplayNames(locale, { type: "region", style: "short" }).of(code) ?? code;
}

/** The countries in their groups. Either language and the official name find a country too */
export function steamCountryGroups(codes: string[], locale: string) {
  const other = locale === "ar" ? "en" : "ar";
  const item = (code: string) => ({
    value: code,
    label: steamCountryName(code, locale),
    keywords: [steamCountryName(code, other), officialName(code, other), officialName(code, locale)].join(
      " ",
    ),
  });
  const listed: string[] = [...FIRST.mena, ...FIRST.popular];
  return [
    { key: "mena" as const, items: FIRST.mena.filter((c) => codes.includes(c)).map(item) },
    { key: "popular" as const, items: FIRST.popular.filter((c) => codes.includes(c)).map(item) },
    {
      key: "more" as const,
      items: codes
        .filter((c) => !listed.includes(c))
        .map(item)
        .sort((a, b) => a.label.localeCompare(b.label, locale)),
    },
  ].filter((g) => g.items.length);
}
