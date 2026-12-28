import type { MetadataRoute } from "next";

import { storeUrl } from "@/config/site";
import { getStoreGames, getStoreProducts } from "@/lib/api/product.api";
import { getStoreSitemap } from "@/lib/api/sitemap.api";
import { absoluteUrl, hreflangLanguages } from "@/lib/meta/seo-host";
import { productPath } from "@/lib/utils/product-path";

/*
 * /sitemap.xml: every public page in both languages, each entry pointing at its Arabic and English twins.
 *  - Home.
 *  - Top-ups, gift cards, and gift games once some are on sale, with a page of all game series and one for each.
 *  - The common questions (/faq). Not /shop: it is the search results, which are not indexed.
 *  - Every live product (GET /store/sitemap says when each last changed), with its card artwork as an image entry (read from the product list).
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
  const { products, pages } = result.data;
  const [images, games] = await Promise.all([productImages(), getStoreGames()]);
  const series = games.ok ? games.data.series : [];

  return [
    ...entries("", { changeFrequency: "daily", priority: 1 }),
    ...entries("top-ups", { changeFrequency: "daily", priority: 0.9 }),
    ...entries("gift-cards", { changeFrequency: "daily", priority: 0.9 }),
    ...(products.some((p) => p.kind === "STEAM_GAME")
      ? entries("gift-games", { changeFrequency: "daily", priority: 0.9 })
      : []),
    ...(series.length ? entries("gift-games/series", { changeFrequency: "daily", priority: 0.8 }) : []),
    ...series.flatMap((s) =>
      entries(`gift-games/series/${s.slug}`, { changeFrequency: "daily", priority: 0.8 }),
    ),
    ...entries("faq", { changeFrequency: "monthly", priority: 0.5 }),
    ...products.flatMap((p) => {
      const image = images.get(p.slug);
      return entries(productPath(p.kind, p.slug).slice(1), {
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
