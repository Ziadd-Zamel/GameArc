import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { type AnalyticsRangeParams, rangeQuery } from "@/lib/utils/analytics-range";
import SessionPage from "./_components/session-page";

interface SessionPageProps {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<AnalyticsRangeParams>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Analytics");
  return { title: t("session_title") };
}

export default async function Page({ params, searchParams }: SessionPageProps) {
  const [{ sessionId }, query] = await Promise.all([params, searchParams]);
  return (
    <SessionPage
      sessionId={sessionId}
      rangeQuery={rangeQuery({ range: query.range, date_from: query.date_from, date_to: query.date_to })}
    />
  );
}
