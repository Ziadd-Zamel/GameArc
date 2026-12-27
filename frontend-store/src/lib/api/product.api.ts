import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/* Public catalogue reads for Server Components (no sign-in), cached and tagged. Each returns an ApiResult: wrap it
 * in catchError(). `zone` is a two-letter country code (EG); without it the API uses its first country. */

/** Every product, a page at a time: search by name (q), top-ups or gift cards only (kind), limit up to 48 */
export function getStoreProducts(
  query: {
    page?: number;
    limit?: number;
    zone?: string;
    q?: string;
    kind?: ProductKind;
    /** The price the card says: from minPrice up to, but not including, maxPrice */
    minPrice?: number;
    maxPrice?: number;
    /** Steam games: tag keys separated by commas (every one of them), and one series by its slug */
    tags?: string;
    series?: string;
  } = {},
) {
  return api.get<StoreProductsPage>("/store/products", { query, ...catalogueCache("products") });
}

/** Every product of one type, for the pages that show them all at once (up to 192) */
export async function getAllOfKind(kind: ProductKind): Promise<ApiResult<StoreProductCard[]>> {
  const first = await getStoreProducts({ kind, limit: 48 });
  if (!first.ok) return first;
  const products = [...first.data.data];
  const rest = Array.from({ length: Math.min(first.data.meta.totalPages, 4) - 1 }, (_, i) =>
    getStoreProducts({ kind, page: i + 2, limit: 48 }),
  );
  for (const page of await Promise.all(rest)) {
    if (!page.ok) return page;
    products.push(...page.data.data);
  }
  return { ...first, data: products };
}

/** The Steam games page above its list. `top` = Steam AppIDs, the best selling first */
export function getStoreGames(top: number[] = []) {
  return api.get<StoreGames>("/store/games", {
    query: { top: top.length ? top.join() : undefined },
    ...catalogueCache("products"),
  });
}

/** Steam games are on sale: their page is in the menus only then */
export async function hasSteamGames() {
  const result = await getStoreProducts({ kind: "STEAM_GAME", limit: 1 });
  return result.ok && result.data.meta.total > 0;
}

/** A product page: regions, packages and related products. A `{ redirect }` answer (isRedirect) means the slug changed */
export function getStoreProduct(slug: string, zone?: string) {
  return api.get<StoreProductPage | StoreRedirect>(`/store/products/${encodeURIComponent(slug)}`, {
    query: { zone },
    ...catalogueCache("products", `product:${slug}`),
  });
}
