import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import DiscountsPage from "./_components/discounts-page";

interface MainPageProps {
  searchParams: Promise<{ page?: string; per_page?: string; search?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Discounts");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const per_page = Math.max(1, Math.min(100, Number(params.per_page) || 15));
  const search = params.search?.trim() || undefined;

  return <DiscountsPage page={page} per_page={per_page} search={search} />;
}
