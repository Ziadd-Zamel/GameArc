import type { CatalogueCategory } from "@/components/features/types";

/*
 * Turns the API's category (StoreCategory, already in the page's language) into the shape CategoryCard takes. Category artwork
 * is delivered as 4:5 (1080×1350), so that is its size; it is always shown whole.
 */
export function toCatalogueCategory(c: StoreCategory): CatalogueCategory {
  const name = c.name;
  return {
    slug: c.slug,
    name,
    href: `/categories/${c.slug}`,
    art: c.imageUrl
      ? {
          src: c.imageUrl,
          alt: c.imageAlt ?? name,
          width: 1080,
          height: 1350,
        }
      : null,
    description: c.description ?? undefined,
    productCount: c.productCount,
  };
}
