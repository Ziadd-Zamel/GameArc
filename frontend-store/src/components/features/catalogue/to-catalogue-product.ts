import type { CatalogueProduct } from "@/components/features/types"

/*
 * Turns the API's bilingual product card (StoreProductCard) into the localised shape the catalogue components take.
 * The API gives no image size, so the artwork gets its template's ratio (gift cards 5:7, top-ups 3:4); ProductArt
 * shows it whole either way. Regions carry their code as the name until the API sends region names on cards.
 */
export function toCatalogueProduct(p: StoreProductCard, locale: string): CatalogueProduct {
  const ar = locale === "ar"
  const name = ar ? p.nameAr : p.nameEn
  const gift = p.kind === "GIFT_CARD"
  const from = p.fromPrice != null ? Number(p.fromPrice) : null
  const was = p.compareAtPrice != null ? Number(p.compareAtPrice) : null
  return {
    id: p.id,
    slug: p.slug,
    kind: p.kind,
    name,
    href: `/products/${p.slug}`,
    art: p.imageUrl
      ? { src: p.imageUrl, alt: (ar ? p.imageAltAr : p.imageAltEn) ?? name, width: gift ? 500 : 600, height: gift ? 700 : 800 }
      : null,
    category: { slug: p.category.slug, name: ar ? p.category.nameAr : p.category.nameEn },
    regions: p.regionCodes.map((code) => ({ code, name: code })),
    fromPrice: from,
    compareAtPrice: from != null && was != null && was > from ? was : null,
  }
}
