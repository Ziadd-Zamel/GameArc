"use client";

import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import type { CategoryProductsInput, ProductsInput } from "@/lib/schemas/catalog.schema";
import {
  getCategoryProductsService,
  getProductReviewsService,
  getProductService,
  searchProductsService,
} from "@/lib/services/catalog.service";
import { callAction } from "@/lib/utils/call-action";
import { useDebouncedValue } from "./use-debounced-value";

/**
 * Catalogue reads in the browser: live search and "load more". The first page of a list should come from the
 * server (lib/api/product.api.ts, category.api.ts) and be passed in as `initialPage`, so the page renders without waiting.
 */

const nextPage = (last: { meta: PaginationMeta }) =>
  last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined;

/**
 * Live search as the customer types: waits for a pause, needs `minLength` characters, and keeps the previous
 * results on screen while the next ones load.
 */
export function useProductSearch(
  q: string,
  {
    zone,
    kind,
    limit = 8,
    minLength = 2,
    delay = 300,
  }: Omit<ProductsInput, "q" | "page"> & {
    minLength?: number;
    delay?: number;
  } = {},
) {
  const term = useDebouncedValue(q.trim(), delay);
  const query = { q: term, zone, kind, limit };
  return useQuery({
    queryKey: queryKeys.catalog.search(query),
    queryFn: () => callAction(searchProductsService, query),
    enabled: term.length >= minLength,
    placeholderData: keepPreviousData,
  });
}

/** The shop's first products that can be bought, offered when a search is empty or finds nothing. Asked for only while `enabled` */
export function useSuggested(enabled: boolean) {
  const query = { limit: 12 };
  return useQuery({
    queryKey: queryKeys.catalog.search(query),
    queryFn: () => callAction(searchProductsService, query),
    enabled,
    staleTime: 5 * 60_000,
    select: (page) => page.data.filter((p) => p.fromPrice !== null).slice(0, 6),
  });
}

/** The store page's list, a page at a time: starts from the server's copy, and keeps the last products on screen while
 *  the next ones load */
export function useShopProducts(query: ProductsInput, initialData?: StoreProductsPage) {
  return useQuery({
    queryKey: queryKeys.catalog.products({ paged: true, ...query }),
    queryFn: () => callAction(searchProductsService, query),
    initialData,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

/** Every product (or a search), with "load more" */
export function useProducts(query: Omit<ProductsInput, "page"> = {}, initialPage?: StoreProductsPage) {
  return useInfiniteQuery({
    queryKey: queryKeys.catalog.products(query),
    queryFn: ({ pageParam }) => callAction(searchProductsService, { ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    ...(initialPage ? { initialData: { pages: [initialPage], pageParams: [1] } } : {}),
  });
}

/** A category's products, with "load more". A page answered with `redirect` means the slug changed */
export function useCategoryProducts(
  { slug, ...query }: Omit<CategoryProductsInput, "page">,
  initialPage?: StoreCategoryPage,
) {
  return useInfiniteQuery({
    queryKey: queryKeys.catalog.category(slug, query),
    queryFn: async ({ pageParam }) => {
      const page = await callAction(getCategoryProductsService, { slug, ...query, page: pageParam });
      if ("redirect" in page) throw new Error(`Category moved to ${page.redirect}`);
      return page;
    },
    initialPageParam: 1,
    getNextPageParam: nextPage,
    ...(initialPage ? { initialData: { pages: [initialPage], pageParams: [1] } } : {}),
  });
}

/** A product's reviews with "show more", starting from the page's own first ones */
export function useProductReviews(slug: string, first: ProductReviews) {
  return useInfiniteQuery({
    queryKey: queryKeys.catalog.reviews(slug),
    queryFn: ({ pageParam }) =>
      callAction(getProductReviewsService, { slug, page: pageParam, limit: first.meta.limit }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    initialData: { pages: [first], pageParams: [1] },
    staleTime: 5 * 60_000,
  });
}

/** A product's data refreshed in the browser (prices, stock), starting from the server's copy */
export function useProduct(
  slug: string,
  { zone, initialData }: { zone?: string; initialData?: StoreProductPage } = {},
) {
  return useQuery({
    queryKey: queryKeys.catalog.product(slug, zone),
    queryFn: () => callAction(getProductService, { slug, zone }),
    initialData,
    staleTime: 60_000,
  });
}
