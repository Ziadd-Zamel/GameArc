import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import type { SpotlightItem } from "@/components/features/catalogue/spotlight";

const MOST = 5;

/**
 * The products a page's banner shows: the dashboard's picks first, then the page's own order. Only ones that can be
 * bought and have the picture the banner needs (`art`: the wide artwork; else the product's own).
 */
export function toSpotlight(
  products: StoreProductCard[],
  picks: StoreProductCard[],
  locale: string,
  art: boolean,
): SpotlightItem[] {
  const first = picks.flatMap((pick) => products.filter((p) => p.id === pick.id));
  return [...new Set([...first, ...products])]
    .filter((p) => p.fromPrice !== null && (art ? p.wideImageUrl : p.imageUrl))
    .slice(0, MOST)
    .map((p) => ({ ...toCatalogueProduct(p, locale), wide: p.wideImageUrl ?? null }));
}
