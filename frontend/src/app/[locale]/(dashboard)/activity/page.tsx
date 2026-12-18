import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ACTIVITY_AREAS, ACTIVITY_LEVELS } from "@/lib/api/activity.api";
import ActivityPage from "./_components/activity-page";

interface MainPageProps {
  searchParams: Promise<{
    page?: string;
    per_page?: string;
    search?: string;
    area?: string;
    level?: string;
    by?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Activity");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const per_page = Math.max(1, Math.min(100, Number(params.per_page) || 30));
  const search = params.search?.trim() || undefined;
  // A hand-edited URL shouldn't turn into an API validation error
  const area = ACTIVITY_AREAS.find((a) => a === params.area);
  const level = ACTIVITY_LEVELS.find((l) => l === params.level);
  const by = params.by === "person" || params.by === "system" ? params.by : undefined;

  return <ActivityPage page={page} per_page={per_page} search={search} area={area} level={level} by={by} />;
}
