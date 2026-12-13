import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import CategoriesPage from "./_components/categories-page";

interface MainPageProps {
  searchParams: Promise<{
    page?: string;
    per_page?: string;
    search?: string;
    status?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Categories");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const resolvedParams = await searchParams;

  const page = Math.max(1, Number(resolvedParams.page) || 1);
  // The API caps limit at 100
  const per_page = Math.max(
    1,
    Math.min(100, Number(resolvedParams.per_page) || 20),
  );
  const search = resolvedParams.search?.trim() || undefined;
  const status =
    resolvedParams.status === "active" || resolvedParams.status === "inactive"
      ? resolvedParams.status
      : undefined;

  return (
    <CategoriesPage
      page={page}
      per_page={per_page}
      search={search}
      status={status}
    />
  );
}
