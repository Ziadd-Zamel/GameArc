import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ZonesPage from "./_components/zones-page";

interface MainPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Zones");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const resolvedParams = await searchParams;

  const search = resolvedParams.search?.trim() || undefined;
  // Only active/inactive reach the API; "all" means no filter
  const status =
    resolvedParams.status === "active" || resolvedParams.status === "inactive"
      ? resolvedParams.status
      : undefined;

  return <ZonesPage search={search} status={status} />;
}
