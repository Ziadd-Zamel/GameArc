import { getTranslations } from "next-intl/server";
import { TableErrorState } from "@/components/shared/table/table-states";
import { getAnalyticsOverview } from "@/lib/api/analytics.api";
import { type AnalyticsRangeParams, rangeQuery } from "@/lib/utils/analytics-range";
import catchError from "@/lib/utils/catch-error";
import AnalyticsHeader from "./analytics-header";
import OverviewView from "./overview-view";

interface AnalyticsPageProps {
  range: AnalyticsRange & { preset: AnalyticsRangePreset };
  query: AnalyticsRangeParams;
}

export default async function AnalyticsPage({ range, query }: AnalyticsPageProps) {
  const [t, [data, error]] = await Promise.all([
    getTranslations("Analytics"),
    catchError(() => getAnalyticsOverview(range)),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <AnalyticsHeader title={t("overview_title")} range={range} />
      {error !== null ? (
        <TableErrorState error={error} />
      ) : (
        <OverviewView data={data} rangeQuery={rangeQuery(query)} />
      )}
    </div>
  );
}
