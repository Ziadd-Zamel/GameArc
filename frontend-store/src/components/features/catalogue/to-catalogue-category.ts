import type { CatalogueCategory } from "@/components/features/types"

/*
 * Turns the API's bilingual category (StoreCategory) into the localised shape CategoryCard takes. Category artwork
 * is delivered as 4:5 (1080×1350), so that is its size; it is always shown whole.
 */
export function toCatalogueCategory(c: StoreCategory, locale: string): CatalogueCategory {
  const ar = locale === "ar"
  const name = ar ? c.nameAr : c.nameEn
  return {
    slug: c.slug,
    name,
    href: `/categories/${c.slug}`,
    art: c.imageUrl
      ? {
          src: c.imageUrl,
          alt: (ar ? c.imageAltAr : c.imageAltEn) ?? name,
          width: 1080,
          height: 1350,
        }
      : null,
    description: (ar ? c.descriptionAr : c.descriptionEn) ?? undefined,
    productCount: c.productCount,
  }
}
