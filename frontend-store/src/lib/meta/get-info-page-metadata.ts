import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { storeUrl } from "@/config/site";
import { getStorePage } from "@/lib/api/store-page.api";
import { absoluteUrl, hreflangLanguages, ogLocale } from "@/lib/meta/seo-host";

/*
 * Metadata for the store text pages (about, terms, privacy, refund, delivery, contact):
 * title and description from the dashboard's SEO fields, canonical + hreflang (Arabic ↔ English),
 * Open Graph and Twitter cards for link previews, and robots.
 * A page with no text (or an API failure) is never indexed, so search engines don't keep an empty page.
 */

/** The store's default link-preview image: the logo on the brand navy, 1200×630 (public/brand/og-default.png) */
export const OG_IMAGE = {
  url: "/brand/og-default.png",
  width: 1200,
  height: 630,
  type: "image/png",
} as const;

export async function getInfoPageMetadata(key: StorePageKey, locale: string): Promise<Metadata> {
  // The locale for this render (lets the API client read it without the request, so the page can be cached)
  setRequestLocale(locale);
  // Translation
  const t = await getTranslations({ locale, namespace: "Store.footer" });
  const tm = await getTranslations({ locale, namespace: "Metadata" });

  // Page data (the same cached read the page itself uses)
  const result = await getStorePage(key);
  const page = result.ok ? result.data : null;

  // Texts: the dashboard's SEO fields, else the page name and the store description
  const name = t(`pages.${key}`);
  const title = (page && (page.metaTitle ?? "")) || `${name} · GameArc`;
  const description = (page && (page.metaDescription ?? "")) || tm("description");
  const canonical = absoluteUrl(locale, key);
  const indexable = page !== null;

  return {
    metadataBase: new URL(storeUrl),
    title: { absolute: title },
    description,
    alternates: { canonical, languages: hreflangLanguages(key) },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "GameArc",
      locale: ogLocale(locale),
      alternateLocale: [ogLocale(locale === "ar" ? "en" : "ar")],
      title,
      description,
      images: [{ ...OG_IMAGE, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
    robots: { index: indexable, follow: indexable },
  };
}
