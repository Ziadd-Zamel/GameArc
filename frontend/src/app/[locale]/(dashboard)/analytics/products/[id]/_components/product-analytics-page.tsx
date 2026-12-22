import { PageErrorState } from "@/components/shared/page-states";
import { getAnalyticsProduct } from "@/lib/api/analytics.api";
import { type AnalyticsRangeParams, rangeQuery } from "@/lib/utils/analytics-range";
import catchError from "@/lib/utils/catch-error";
import ProductAnalyticsView from "./product-analytics-view";

interface ProductAnalyticsPageProps {
  id: string;
  range: AnalyticsRange & { preset: AnalyticsRangePreset };
  query: AnalyticsRangeParams;
}

export default async function ProductAnalyticsPage({ id, range, query }: ProductAnalyticsPageProps) {
  const [data, error] = await catchError(() => getAnalyticsProduct(id, range));
  if (error !== null)
    return <PageErrorState error={error} backHref={`/analytics/products${rangeQuery(query)}`} />;

  return <ProductAnalyticsView data={data} range={range} rangeQuery={rangeQuery(query)} />;
}
