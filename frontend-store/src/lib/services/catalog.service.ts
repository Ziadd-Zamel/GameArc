"use server";

import { z } from "zod";
import { api } from "@/lib/connection/api-client";
import { CATALOGUE_REVALIDATE } from "@/lib/connection/config";
import { noInput, storeAction } from "@/lib/connection/store-action";
import { categoryProductsSchema, productReviewsSchema, productsSchema } from "@/lib/schemas/catalog.schema";

/**
 * Catalogue reads the browser asks for after the page has loaded: live search, "load more" and the avatar picker.
 * Pages read the catalogue on the server instead (lib/api/*.api.ts).
 */

const cache = { next: { revalidate: CATALOGUE_REVALIDATE, tags: ["store", "products"] } };

/** Search and list products, a page at a time */
export const searchProductsService = storeAction(productsSchema, (query) =>
  api.get<StoreProductsPage>("/store/products", { query, ...cache }),
);

/** A category's products, a page at a time. `{ redirect }` when the slug changed */
export const getCategoryProductsService = storeAction(categoryProductsSchema, ({ slug, ...query }) =>
  api.get<StoreCategoryPage | StoreRedirect>(`/store/categories/${encodeURIComponent(slug)}`, {
    query,
    ...cache,
  }),
);

export const getAvatarsService = storeAction(noInput, () =>
  api.get<StoreAvatar[]>("/store/avatars", {
    next: { revalidate: CATALOGUE_REVALIDATE, tags: ["store", "avatars"] },
  }),
);

/** More of a product's reviews, a page at a time */
export const getProductReviewsService = storeAction(productReviewsSchema, ({ slug, ...query }) =>
  api.get<ProductReviews>(`/store/products/${encodeURIComponent(slug)}/reviews`, { query, ...cache }),
);

/** A product page's data, e.g. to refresh stock and prices without reloading */
export const getProductService = storeAction(
  z
    .object({ slug: z.string().trim().min(1).max(120), zone: z.string().trim().length(2).optional() })
    .strict(),
  ({ slug, zone }) =>
    api.get<StoreProductPage | StoreRedirect>(`/store/products/${encodeURIComponent(slug)}`, {
      query: { zone },
      ...cache,
    }),
);
