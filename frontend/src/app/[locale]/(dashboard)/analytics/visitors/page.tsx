import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ANALYTICS_OUTCOMES } from "@/lib/api/analytics.api";
import { type AnalyticsRangeParams, resolveAnalyticsRange } from "@/lib/utils/analytics-range";
import VisitorsPage from "./_components/visitors-page";

interface MainPageProps {
  searchParams: Promise<
    AnalyticsRangeParams & { page?: string; per_page?: string; outcome?: string; product?: string }
  >;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Analytics");
  return { title: t("visitors_title") };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function Page({ searchParams }: MainPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const per_page = Math.max(1, Math.min(100, Number(params.per_page) || 20));
  // A hand-edited URL shouldn't turn into an API validation error
  const outcome = ANALYTICS_OUTCOMES.find((o) => o === params.outcome && o !== "all");
  const productId = params.product && UUID.test(params.product) ? params.product : undefined;

  return (
    <VisitorsPage
      range={resolveAnalyticsRange(params)}
      query={{ range: params.range, date_from: params.date_from, date_to: params.date_to }}
      page={page}
      per_page={per_page}
      outcome={outcome}
      productId={productId}
    />
  );
}
