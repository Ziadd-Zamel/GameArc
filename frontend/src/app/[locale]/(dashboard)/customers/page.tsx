import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import CustomersPage from "./_components/customers-page";

interface MainPageProps {
  searchParams: Promise<{
    page?: string;
    per_page?: string;
    search?: string;
    status?: string;
    zone_id?: string;
  }>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Customers");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const resolvedParams = await searchParams;

  const mainPage = Math.max(1, Number(resolvedParams.page) || 1);
  // The API caps limit at 100
  const mainLimit = Math.max(
    1,
    Math.min(100, Number(resolvedParams.per_page) || 15),
  );
  const search = resolvedParams.search?.trim() || undefined;
  const status =
    resolvedParams.status === "active" || resolvedParams.status === "blocked"
      ? resolvedParams.status
      : undefined;
  // A hand-edited URL shouldn't turn into an API validation error
  const zone_id =
    resolvedParams.zone_id && UUID.test(resolvedParams.zone_id)
      ? resolvedParams.zone_id
      : undefined;

  return (
    <CustomersPage
      page={mainPage}
      per_page={mainLimit}
      search={search}
      status={status}
      zone_id={zone_id}
    />
  );
}
