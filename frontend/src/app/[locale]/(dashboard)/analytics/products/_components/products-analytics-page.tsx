import { getTranslations } from "next-intl/server";
import { TableErrorState } from "@/components/shared/table/table-states";
import { getAnalyticsProducts } from "@/lib/api/analytics.api";
import { type AnalyticsRangeParams, rangeQuery } from "@/lib/utils/analytics-range";
import catchError from "@/lib/utils/catch-error";
import AnalyticsHeader from "../../_components/analytics-header";
import ProductsAnalyticsTable from "./products-analytics-table";

interface ProductsAnalyticsPageProps {
  range: AnalyticsRange & { preset: AnalyticsRangePreset };
  query: AnalyticsRangeParams;
  q?: string;
  sort?: AnalyticsProductSort;
}

export default async function ProductsAnalyticsPage({ range, query, q, sort }: ProductsAnalyticsPageProps) {
  const [t, [data, error]] = await Promise.all([
    getTranslations("Analytics"),
    catchError(() => getAnalyticsProducts({ ...range, q, sort })),
  ]);

  return (
    <div className="flex flex-col">
      <AnalyticsHeader title={t("products_title")} range={range} />
      {error !== null ? (
        <TableErrorState error={error} className="mt-4" />
      ) : (
        <ProductsAnalyticsTable items={data.items} rangeQuery={rangeQuery(query)} searching={Boolean(q)} />
      )}
    </div>
  );
}
