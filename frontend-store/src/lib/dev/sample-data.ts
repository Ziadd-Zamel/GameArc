import "server-only";

/*
 * Sample data for local design work: fills empty or short lists so every section shows its real shape (rows that
 * overflow, the gift cards row, more categories, more products in a category).
 *  - On only when STORE_SAMPLE_DATA=1 (set in the gitignored .env.local) AND not a production build, so nothing made
 *    up can ever reach the live store.
 *  - Built from the store's own real items: copies get new ids and slugs ("-sample-2"); sample gift cards without a
 *    real image show the ArtPending stand-in with their name. Nothing here is a real product, price or category.
 */
export const SAMPLE_DATA = process.env.NODE_ENV !== "production" && process.env.STORE_SAMPLE_DATA === "1";

/** Repeats a list's items (new id and slug for each copy) until it holds `size` items */
function fill<T extends { id: string; slug: string }>(list: T[], size: number): T[] {
  if (!list.length || list.length >= size) return list;
  return Array.from({ length: size }, (_, i) => {
    const item = list[i % list.length];
    const n = Math.floor(i / list.length);
    return n === 0
      ? item
      : { ...item, id: `${item.id}-sample-${n + 1}`, slug: `${item.slug}-sample-${n + 1}` };
  });
}

const GIFT_NAMES = [
  { en: "iTunes", ar: "آيتونز" },
  { en: "PlayStation", ar: "بلايستيشن" },
  { en: "Google Play", ar: "جوجل بلاي" },
  { en: "Steam", ar: "ستيم" },
  { en: "Xbox", ar: "إكس بوكس" },
];

/** Gift cards: the real ones first, then named stand-ins (no image) up to `size` */
function giftCards(
  real: StoreProductCard[],
  from: StoreProductCard[],
  size: number,
  locale: string,
): StoreProductCard[] {
  const base = real[0] ?? from.find((p) => p.kind === "GIFT_CARD") ?? from[0];
  if (!base) return real;
  const extra = GIFT_NAMES.slice(0, Math.max(0, size - real.length - (real.length ? 0 : 1))).map((g, i) => ({
    ...base,
    id: `sample-gift-${i}`,
    slug: `sample-gift-${i}`,
    kind: "GIFT_CARD" as const,
    name: locale === "ar" ? g.ar : g.en,
    imageUrl: null,
  }));
  return [...(real.length ? real : [{ ...base, kind: "GIFT_CARD" as const }]), ...extra];
}

const CATEGORY_NAMES = [
  { en: "MOBA", ar: "ألعاب موبا" },
  { en: "Sports", ar: "ألعاب رياضية" },
  { en: "Gacha & anime", ar: "جاتشا وأنمي" },
  { en: "Racing", ar: "ألعاب سباق" },
  { en: "Survival", ar: "ألعاب البقاء" },
];

/** More categories: the real ones, then named copies (reusing the real artwork) up to `size` */
function categories(real: StoreCategory[], size: number, locale: string): StoreCategory[] {
  if (!real.length || real.length >= size) return real;
  const extra = CATEGORY_NAMES.slice(0, size - real.length).map((c, i) => {
    const base = real[i % real.length];
    return { ...base, id: `sample-cat-${i}`, slug: `sample-cat-${i}`, name: locale === "ar" ? c.ar : c.en };
  });
  return [...real, ...extra];
}

export function sampleHome(home: StoreHome, locale: string): StoreHome {
  if (!SAMPLE_DATA) return home;
  const all = [...home.popular, ...home.topups, ...home.giftCards];
  return {
    ...home,
    categories: categories(home.categories, 8, locale),
    topups: fill(home.topups, 10),
    popular: fill(home.popular, 10),
    giftCards: giftCards(home.giftCards, all, 6, locale),
  };
}

export function sampleCategories(list: StoreCategory[], locale: string): StoreCategory[] {
  return SAMPLE_DATA ? categories(list, 8, locale) : list;
}

export function sampleCategoryPage(page: StoreCategoryPage): StoreCategoryPage {
  if (!SAMPLE_DATA) return page;
  return { ...page, data: fill(page.data, 10) };
}

export function sampleProductsPage(page: StoreProductsPage): StoreProductsPage {
  if (!SAMPLE_DATA) return page;
  return { ...page, data: fill(page.data, Math.max(page.data.length, 12)) };
}
