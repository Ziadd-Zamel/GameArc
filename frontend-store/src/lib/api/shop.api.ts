import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/* Public catalogue reads for Server Components (no sign-in), cached and tagged. Each returns an ApiResult: wrap it
 * in catchError(). `zone` is a two-letter country code (EG); without it the API uses its first country. */

/** The store page: offers, best sellers, newest products and SEO texts */
export function getStoreShop(zone?: string) {
  return api.get<StoreShop>("/store/shop", { query: { zone }, ...catalogueCache("shop") });
}
