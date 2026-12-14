import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/* Public catalogue reads for Server Components (no sign-in), cached and tagged. Each returns an ApiResult: wrap it
 * in catchError(). `zone` is a two-letter country code (EG); without it the API uses its first country. */

/** Every product, a page at a time: search by name (q), top-ups or gift cards only (kind), limit up to 48 */
export function getStoreProducts(
  query: { page?: number; limit?: number; zone?: string; q?: string; kind?: ProductKind } = {},
) {
  return api.get<StoreProductsPage>("/store/products", { query, ...catalogueCache("products") });
}

/** A product page: regions, packages and related products. A `{ redirect }` answer (isRedirect) means the slug changed */
export function getStoreProduct(slug: string, zone?: string) {
  return api.get<StoreProductPage | StoreRedirect>(`/store/products/${encodeURIComponent(slug)}`, {
    query: { zone },
    ...catalogueCache("products", `product:${slug}`),
  });
}
