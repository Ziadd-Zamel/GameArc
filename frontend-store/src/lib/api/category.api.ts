import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/* Public catalogue reads for Server Components (no sign-in), cached and tagged. Each returns an ApiResult: wrap it
 * in catchError(). `zone` is a two-letter country code (EG); without it the API uses its first country. */

/** Categories that have products */
export function getStoreCategories() {
  return api.get<StoreCategory[]>("/store/categories", catalogueCache("categories"));
}

/** A category and its products, a page at a time. A `{ redirect }` answer (isRedirect) means the slug changed */
export function getStoreCategory(
  slug: string,
  query: { page?: number; limit?: number; zone?: string; kind?: ProductKind } = {},
) {
  return api.get<StoreCategoryPage | StoreRedirect>(`/store/categories/${encodeURIComponent(slug)}`, {
    query,
    ...catalogueCache("categories", `category:${slug}`),
  });
}
