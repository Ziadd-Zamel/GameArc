import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { storeUrl } from "@/config/site";
import { OG_IMAGE } from "@/lib/meta/get-info-page-metadata";
import { absoluteUrl, hreflangLanguages, ogLocale } from "@/lib/meta/seo-host";

/*
 * Metadata for the catalogue pages (categories, a category): title and description, canonical + hreflang
 * (Arabic ↔ English), Open Graph and Twitter cards, and robots.
 *  - `path` is the page without the locale ("categories/battle-royale"); `query` is kept in the canonical only
 *    for real page numbers (page 2 is its own page; filters are not).
 *  - Page 2 and on add " – صفحة 2" / " – Page 2" to the title and description, so each page stays unique.
 *  - `image` is the page's own artwork when it has one (a category's 4:5 art), else the store logo.
 */
export async function getCatalogueMetadata(input: {
  locale: string;
  path: string;
  title: string;
  description: string;
  page?: number;
  image?: { url: string; width: number; height: number; alt: string } | null;
  index?: boolean;
}): Promise<Metadata> {
  const t = await getTranslations({ locale: input.locale, namespace: "Metadata" });
  const paged = Boolean(input.page && input.page > 1);
  const suffix = paged ? t("pageSuffix", { n: input.page ?? 1 }) : "";
  // Before the store name when the title ends with it ("… – صفحة 2 · GameArc")
  const brand = " · GameArc";
  const title = input.title.endsWith(brand)
    ? `${input.title.slice(0, -brand.length)}${suffix}${brand}`
    : `${input.title}${suffix}`;
  const description = `${input.description}${suffix}`;
  const base = absoluteUrl(input.locale, input.path);
  const canonical = paged ? `${base}?page=${input.page}` : base;
  const index = input.index ?? true;
  const images = input.image ? [input.image] : [{ ...OG_IMAGE, alt: input.title }];

  return {
    metadataBase: new URL(storeUrl),
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      // Page 2 in Arabic pairs with page 2 in English
      languages: Object.fromEntries(
        Object.entries(hreflangLanguages(input.path)).map(([k, v]) => [
          k,
          paged ? `${v}?page=${input.page}` : v,
        ]),
      ),
    },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "GameArc",
      locale: ogLocale(input.locale),
      alternateLocale: [ogLocale(input.locale === "ar" ? "en" : "ar")],
      title,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [images[0].url],
    },
    robots: { index, follow: true },
  };
}

/** The first paragraph of a long text, cut at a word to about `max` characters (for meta descriptions) */
export function shortText(text: string | null | undefined, max = 160) {
  const first =
    (text ?? "")
      .split(/\n\s*\n/)[0]
      ?.replace(/\s+/g, " ")
      .trim() ?? "";
  if (first.length <= max) return first;
  const cut = first.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6))}…`;
}
