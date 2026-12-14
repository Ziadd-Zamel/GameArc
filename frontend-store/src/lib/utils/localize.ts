/**
 * The API sends every text twice (En/Ar). These pick the one for the page's language, falling back to the other
 * when one is empty, so a half-translated product never shows a blank.
 */
export function pick(locale: Locale | string, en: string | null | undefined, ar: string | null | undefined) {
  const first = locale === "ar" ? ar : en;
  const second = locale === "ar" ? en : ar;
  return (first?.trim() ? first : second) ?? "";
}

/** pick() for an object with `<field>En` / `<field>Ar`: localized(locale, product, "name") */
export function localized<K extends string>(
  locale: Locale | string,
  source: { [P in `${K}En` | `${K}Ar`]?: string | null },
  field: K,
) {
  const s = source as Record<string, string | null | undefined>;
  return pick(locale, s[`${field}En`], s[`${field}Ar`]);
}

/** Decimal strings from the API as numbers for display ("1389.50" → 1389.5); null stays null */
export const toMoney = (value: DecimalString | null | undefined) => (value == null ? null : Number(value));
