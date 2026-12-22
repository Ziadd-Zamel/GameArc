import "server-only";

import { api } from "@/lib/connection/api-client";

export const ANALYTICS_PRODUCT_SORTS: AnalyticsProductSort[] = [
  "views",
  "purchases",
  "revenue",
  "conversion",
];
export const ANALYTICS_OUTCOMES: AnalyticsSessionOutcome[] = ["all", "checkout", "purchase", "bounce"];

export async function getAnalyticsOverview({ from, to }: AnalyticsRange) {
  return api.get<AnalyticsOverview>("/analytics/overview", { query: { from, to } });
}

interface AnalyticsProductsQuery extends AnalyticsRange {
  q?: string;
  sort?: AnalyticsProductSort;
}

export async function getAnalyticsProducts({ from, to, q, sort }: AnalyticsProductsQuery) {
  return api.get<{ items: AnalyticsProductStat[] }>("/analytics/products", { query: { from, to, q, sort } });
}

export async function getAnalyticsProduct(id: string, { from, to }: AnalyticsRange) {
  return api.get<AnalyticsProductDetails>(`/analytics/products/${encodeURIComponent(id)}`, {
    query: { from, to },
  });
}

interface AnalyticsSessionsQuery extends AnalyticsRange {
  productId?: string;
  outcome?: AnalyticsSessionOutcome;
  page: number;
  pageSize: number;
}

export async function getAnalyticsSessions({
  from,
  to,
  productId,
  outcome,
  page,
  pageSize,
}: AnalyticsSessionsQuery) {
  return api.get<AnalyticsSessionsPage>("/analytics/sessions", {
    query: { from, to, productId, outcome, page, pageSize },
  });
}

export async function getAnalyticsSession(sessionId: string) {
  return api.get<AnalyticsSessionDetails>(`/analytics/sessions/${encodeURIComponent(sessionId)}`);
}

export async function getTrackingPixels() {
  return api.get<{ items: TrackingPixel[] }>("/tracking-pixels");
}

/**
 * Every product and category, for the pixel scope picker and the visitors' product filter.
 * The list endpoints answer at most 100 rows a page, so this walks the pages (capped at 1,000 rows).
 */
export async function getPixelPathOptions(
  types: PixelPathOption["type"][] = ["product", "category"],
): Promise<ApiResult<PixelPathOption[]>> {
  const options: PixelPathOption[] = [];
  const sources = [
    ["/products", "product"],
    ["/categories", "category"],
  ] as const;

  for (const [endpoint, type] of sources.filter(([, ty]) => types.includes(ty))) {
    for (let page = 1; page <= 10; page++) {
      const res = await api.get<Paginated<ProductListItem | CategoryListItem>>(endpoint, {
        query: { page, limit: 100 },
      });
      if (!res.ok) return res;
      for (const item of res.data.data) {
        options.push({
          path: `/${type === "product" ? "products" : "categories"}/${item.slug}`,
          nameEn: item.nameEn,
          nameAr: item.nameAr,
          imageUrl: item.imageUrl,
          type,
          id: item.id,
        });
      }
      if (page >= res.data.meta.totalPages) break;
    }
  }

  return { ok: true, status: 200, data: options };
}
