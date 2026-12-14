import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/* Public catalogue reads for Server Components (no sign-in), cached and tagged. Each returns an ApiResult: wrap it
 * in catchError(). `zone` is a two-letter country code (EG); without it the API uses its first country. */

/** The home page: slides, hand-picked categories, top-ups, popular products, gift cards, FAQs and SEO texts */
export function getStoreHome(zone?: string) {
  return api.get<StoreHome>("/store/home", { query: { zone }, ...catalogueCache("home") });
}
