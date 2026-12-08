import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import RegionsPage from "./_components/regions-page";

interface MainPageProps {
  searchParams: Promise<{
    page?: string;
    per_page?: string;
    search?: string;
    status?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Regions");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const resolvedParams = await searchParams;

  const page = Math.max(1, Number(resolvedParams.page) || 1);
  // The API caps limit at 100
  const per_page = Math.max(
    1,
    Math.min(100, Number(resolvedParams.per_page) || 50),
  );
  const search = resolvedParams.search?.trim() || undefined;
  // Only active/inactive reach the API; "all" means no filter
  const status =
    resolvedParams.status === "active" || resolvedParams.status === "inactive"
      ? resolvedParams.status
      : undefined;

  return (
    <RegionsPage
      page={page}
      per_page={per_page}
      search={search}
      status={status}
    />
  );
}
