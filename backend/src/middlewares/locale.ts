import type { Request, RequestHandler } from 'express';

export type Lang = 'ar' | 'en';

/** The store's language from Accept-Language: English only when asked for before Arabic; Arabic otherwise */
export function langOf(req: Request): Lang {
  const header = req.headers['accept-language'];
  if (typeof header !== 'string') return 'ar';
  for (const part of header.slice(0, 200).split(',')) {
    const tag = part.trim().slice(0, 2).toLowerCase();
    if (tag === 'ar' || tag === 'en') return tag;
  }
  return 'ar';
}

/**
 * Store-facing answers in one language: every `xEn` / `xAr` pair becomes `x`, in the language asked for (the
 * other one when it's empty or blank). The admin app keeps both: it uses routes without this.
 */
export const localized: RequestHandler = (req, res, next) => {
  const lang = langOf(req);
  // Shared caches must keep one copy per language
  res.vary('Accept-Language');
  const json = res.json.bind(res);
  res.json = (body: unknown) => json(localize(body, lang));
  next();
};

const PAIR = /^(.+)(En|Ar)$/;

export function localize(value: unknown, lang: Lang): unknown {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang));
  // Only plain objects: Dates and Decimals keep their own JSON form
  if (value === null || typeof value !== 'object' || Object.getPrototypeOf(value) !== Object.prototype)
    return value;
  const obj = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(obj)) {
    const m = PAIR.exec(key);
    const base = m?.[1];
    if (base && `${base}En` in obj && `${base}Ar` in obj && !(base in obj)) {
      if (base in out) continue;
      const want = obj[`${base}${lang === 'en' ? 'En' : 'Ar'}`];
      const other = obj[`${base}${lang === 'en' ? 'Ar' : 'En'}`];
      out[base] =
        want === null || want === undefined || (typeof want === 'string' && !want.trim()) ? other : want;
    } else {
      out[key] = localize(v, lang);
    }
  }
  return out;
}
