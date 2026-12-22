import { PageErrorState } from "@/components/shared/page-states";
import { getAnalyticsSession } from "@/lib/api/analytics.api";
import catchError from "@/lib/utils/catch-error";
import SessionView from "./session-view";

export default async function SessionPage({
  sessionId,
  rangeQuery,
}: {
  sessionId: string;
  rangeQuery: string;
}) {
  const [data, error] = await catchError(() => getAnalyticsSession(sessionId));
  if (error !== null) return <PageErrorState error={error} backHref={`/analytics/visitors${rangeQuery}`} />;

  return <SessionView data={data} rangeQuery={rangeQuery} />;
}
