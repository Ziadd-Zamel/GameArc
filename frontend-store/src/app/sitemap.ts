import type { MetadataRoute } from "next";

import { storeUrl } from "@/config/site";
import { getStoreProducts, hasSteamGames } from "@/lib/api/product.api";
import { getStoreSitemap } from "@/lib/api/sitemap.api";
import { absoluteUrl, hreflangLanguages } from "@/lib/meta/seo-host";

/*
 * /sitemap.xml: every public page in both languages, each entry pointing at its Arabic and English twins.
 *  - Home.
 *  - Top-ups, gift cards, and gift games once some are on sale.
 *  - The store page (/shop) and the common questions (/faq).
 *  - The categories page, and each category with products (GET /store/sitemap gives when each last changed).
 *  - Every live product (the same endpoint), with its card artwork as an image entry (read from the product list).
 *  - The store text pages that have text (the same endpoint lists them).
 * lastModified is only sent when the API knows it; it is never made up.
 * If the API can't be read the sitemap fails (an error answer) instead of shrinking to a few URLs, so search
 * engines keep the last good one. Rendered per request (the API reads behind it are cached), so a build never
 * depends on the API being reachable.
 */
export const dynamic = "force-dynamic";

type Entry = MetadataRoute.Sitemap[number];

const LOCALES = ["ar", "en"] as const;
/** The product list's largest page, and a ceiling on how many pages are read for the artwork */
const PRODUCTS_PER_PAGE = 48;
const MAX_PRODUCT_PAGES = 40;

/** One entry per language for a path, both carrying the hreflang pair */
function entries(path: string, extra: Omit<Entry, "url" | "alternates">): Entry[] {
  return LOCALES.map((locale) => ({
    url: absoluteUrl(locale, path),
    alternates: { languages: hreflangLanguages(path) },
    ...extra,
  }));
}

const absolute = (src: string) =>
  /^https?:\/\//.test(src) ? src : `${storeUrl}${src.startsWith("/") ? "" : "/"}${src}`;

/** Each product's card artwork by slug (best effort: a missing picture only drops its image entry) */
async function productImages() {
  const images = new Map<string, string>();
  for (let page = 1; page <= MAX_PRODUCT_PAGES; page++) {
    const result = await getStoreProducts({ page, limit: PRODUCTS_PER_PAGE });
    if (!result.ok) break;
    for (const p of result.data.data) if (p.imageUrl) images.set(p.slug, absolute(p.imageUrl));
    if (page >= result.data.meta.totalPages) break;
  }
  return images;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Sitemap data (live pages); no data is an error, never a smaller sitemap
  const result = await getStoreSitemap();
  if (!result.ok) throw new Error(`sitemap: the store API answered ${result.status}`);
  const { products, categories, pages } = result.data;
  const [images, games] = await Promise.all([productImages(), hasSteamGames()]);

  return [
    ...entries("", { changeFrequency: "daily", priority: 1 }),
    ...entries("shop", { changeFrequency: "daily", priority: 0.9 }),
    ...entries("top-ups", { changeFrequency: "daily", priority: 0.9 }),
    ...entries("gift-cards", { changeFrequency: "daily", priority: 0.9 }),
    ...(games ? entries("gift-games", { changeFrequency: "daily", priority: 0.9 }) : []),
    ...entries("faq", { changeFrequency: "monthly", priority: 0.5 }),
    ...(categories.length ? entries("categories", { changeFrequency: "weekly", priority: 0.8 }) : []),
    ...categories.flatMap((c) =>
      entries(`categories/${c.slug}`, {
        lastModified: c.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      }),
    ),
    ...products.flatMap((p) => {
      const image = images.get(p.slug);
      return entries(`products/${p.slug}`, {
        lastModified: p.updatedAt,
        changeFrequency: "daily",
        priority: 0.9,
        ...(image ? { images: [image] } : {}),
      });
    }),
    ...pages.flatMap((page) =>
      entries(page.key, { lastModified: page.updatedAt, changeFrequency: "monthly", priority: 0.5 }),
    ),
  ];
}
