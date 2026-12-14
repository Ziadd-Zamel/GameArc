import "server-only";

import { api } from "@/lib/connection/api-client";
import { CATALOGUE_REVALIDATE } from "@/lib/connection/config";

/**
 * The public catalogue, for Server Components (no sign-in). Cached by Next for CATALOGUE_REVALIDATE seconds and
 * tagged, so a page can be refreshed on demand. Every function returns an ApiResult: wrap it in catchError().
 * `zone` is a two-letter country code (EG); without it the API uses its first country.
 */

const cached = (...tags: string[]) => ({ next: { revalidate: CATALOGUE_REVALIDATE, tags: ["store", ...tags] } });

/** A category or product slug that changed: `redirect` holds the new slug */
export function isRedirect(value: object): value is StoreRedirect {
  return "redirect" in value;
}

export function getZones() {
  return api.get<StoreZone[]>("/store/zones", cached("zones"));
}

export function getStoreHome(zone?: string) {
  return api.get<StoreHome>("/store/home", { query: { zone }, ...cached("home") });
}

export function getStoreShop(zone?: string) {
  return api.get<StoreShop>("/store/shop", { query: { zone }, ...cached("shop") });
}

export function getStoreCategories() {
  return api.get<StoreCategory[]>("/store/categories", cached("categories"));
}

/** A category and its products, a page at a time. A `{ redirect }` answer means the slug changed: redirect there */
export function getStoreCategory(
  slug: string,
  query: { page?: number; limit?: number; zone?: string; kind?: ProductKind } = {},
) {
  return api.get<StoreCategoryPage | StoreRedirect>(`/store/categories/${encodeURIComponent(slug)}`, {
    query,
    ...cached("categories", `category:${slug}`),
  });
}

/** Every product, a page at a time: search by name (q), top-ups or gift cards only (kind), limit up to 48 */
export function getStoreProducts(
  query: { page?: number; limit?: number; zone?: string; q?: string; kind?: ProductKind } = {},
) {
  return api.get<StoreProductsPage>("/store/products", { query, ...cached("products") });
}

/** A product page. A `{ redirect }` answer means the slug changed: redirect there */
export function getStoreProduct(slug: string, zone?: string) {
  return api.get<StoreProductPage | StoreRedirect>(`/store/products/${encodeURIComponent(slug)}`, {
    query: { zone },
    ...cached("products", `product:${slug}`),
  });
}

/** about, terms, privacy, refund, delivery, contact. 404 when the page has no text */
export function getStorePage(key: StorePageKey) {
  return api.get<StoreTextPage>(`/store/pages/${key}`, cached("pages", `page:${key}`));
}

export function getStoreSitemap() {
  return api.get<StoreSitemap>("/store/sitemap", cached("sitemap"));
}

export function getStoreAvatars() {
  return api.get<StoreAvatar[]>("/store/avatars", cached("avatars"));
}
