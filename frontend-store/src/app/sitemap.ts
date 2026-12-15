import type { MetadataRoute } from "next"

import { getStoreSitemap } from "@/lib/api/sitemap.api"
import { absoluteUrl, hreflangLanguages } from "@/lib/meta/seo-host"

/*
 * /sitemap.xml: every public page in both languages, each entry pointing at its Arabic and English twins.
 *  - Home.
 *  - The store text pages that have text (GET /store/sitemap lists them with when they last changed).
 * Products and categories join here once their pages exist (the same endpoint already lists them).
 * lastModified is only sent when the API knows it; it is never made up.
 */
type Entry = MetadataRoute.Sitemap[number]

const LOCALES = ["ar", "en"] as const

/** One entry per language for a path, both carrying the hreflang pair */
function entries(path: string, extra: Omit<Entry, "url" | "alternates">): Entry[] {
  return LOCALES.map((locale) => ({ url: absoluteUrl(locale, path), alternates: { languages: hreflangLanguages(path) }, ...extra }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Sitemap data (live pages)
  const result = await getStoreSitemap()
  const pages = result.ok ? result.data.pages : []

  return [
    ...entries("", { changeFrequency: "daily", priority: 1 }),
    ...pages.flatMap((page) => entries(page.key, { lastModified: page.updatedAt, changeFrequency: "monthly", priority: 0.5 })),
  ]
}
