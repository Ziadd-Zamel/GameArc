import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { type AnalyticsRangeParams, resolveAnalyticsRange } from "@/lib/utils/analytics-range";
import AnalyticsPage from "./_components/analytics-page";

interface MainPageProps {
  searchParams: Promise<AnalyticsRangeParams>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Analytics");
  return { title: t("overview_title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const params = await searchParams;
  return <AnalyticsPage range={resolveAnalyticsRange(params)} query={params} />;
}
