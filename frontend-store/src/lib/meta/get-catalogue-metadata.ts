import type { Metadata } from "next";

import { storeUrl } from "@/config/site";
import { OG_IMAGE } from "@/lib/meta/get-info-page-metadata";
import { absoluteUrl, hreflangLanguages, ogLocale } from "@/lib/meta/seo-host";

/*
 * Metadata for the catalogue pages (categories, a category): title and description, canonical + hreflang
 * (Arabic ↔ English), Open Graph and Twitter cards, and robots.
 *  - `path` is the page without the locale ("categories/battle-royale"); `query` is kept in the canonical only
 *    for real page numbers (page 2 is its own page; filters are not).
 *  - `image` is the page's own artwork when it has one (a category's 4:5 art), else the store logo.
 */
export function getCatalogueMetadata(input: {
  locale: string;
  path: string;
  title: string;
  description: string;
  page?: number;
  image?: { url: string; width: number; height: number; alt: string } | null;
  index?: boolean;
}): Metadata {
  const base = absoluteUrl(input.locale, input.path);
  const canonical = input.page && input.page > 1 ? `${base}?page=${input.page}` : base;
  const index = input.index ?? true;
  const images = input.image ? [input.image] : [{ ...OG_IMAGE, alt: input.title }];

  return {
    metadataBase: new URL(storeUrl),
    title: { absolute: input.title },
    description: input.description,
    alternates: { canonical, languages: hreflangLanguages(input.path) },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "GameArc",
      locale: ogLocale(input.locale),
      alternateLocale: [ogLocale(input.locale === "ar" ? "en" : "ar")],
      title: input.title,
      description: input.description,
      images,
    },
    twitter: {
      card: input.image ? "summary" : "summary_large_image",
      title: input.title,
      description: input.description,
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
