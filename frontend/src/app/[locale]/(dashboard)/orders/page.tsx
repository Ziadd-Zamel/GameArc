import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ORDER_STATUS_VALUES } from "./_components/order-statuses";
import OrdersPage from "./_components/orders-page";

interface MainPageProps {
  searchParams: Promise<{
    page?: string;
    per_page?: string;
    search?: string;
    status?: string;
    test?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Orders");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const per_page = Math.max(1, Math.min(100, Number(params.per_page) || 15));
  const search = params.search?.trim() || undefined;
  // A hand-edited URL shouldn't turn into an API validation error
  const status = ORDER_STATUS_VALUES.find((s) => s === params.status);
  const test = params.test === "true" || params.test === "false" ? params.test : undefined;

  return <OrdersPage page={page} per_page={per_page} search={search} status={status} test={test} />;
}
