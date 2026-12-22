import { getTranslations } from "next-intl/server";
import { TableErrorState } from "@/components/shared/table/table-states";
import { getAnalyticsSessions, getPixelPathOptions } from "@/lib/api/analytics.api";
import { type AnalyticsRangeParams, rangeQuery } from "@/lib/utils/analytics-range";
import catchError from "@/lib/utils/catch-error";
import AnalyticsHeader from "../../_components/analytics-header";
import VisitorsTable from "./visitors-table";

interface VisitorsPageProps {
  range: AnalyticsRange & { preset: AnalyticsRangePreset };
  query: AnalyticsRangeParams;
  page: number;
  per_page: number;
  outcome?: AnalyticsSessionOutcome;
  productId?: string;
}

export default async function VisitorsPage({
  range,
  query,
  page,
  per_page,
  outcome,
  productId,
}: VisitorsPageProps) {
  const [t, [data, error], products] = await Promise.all([
    getTranslations("Analytics"),
    catchError(() => getAnalyticsSessions({ ...range, productId, outcome, page, pageSize: per_page })),
    // The product filter still works without its names, so a failure here is not an error
    getPixelPathOptions(["product"]),
  ]);

  return (
    <div className="flex flex-col">
      <AnalyticsHeader title={t("visitors_title")} range={range} />
      {error !== null ? (
        <TableErrorState error={error} className="mt-4" />
      ) : (
        <VisitorsTable
          sessions={data.items}
          total={data.total}
          pagination={{ currentPage: page, limit: per_page }}
          products={products.ok ? products.data : []}
          rangeQuery={rangeQuery(query)}
          filtered={Boolean(outcome || productId)}
        />
      )}
    </div>
  );
}
