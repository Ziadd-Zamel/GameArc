import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getCustomerById, getCustomerSummary } from "@/lib/api/customer.api";
import { getOrders } from "@/lib/api/order.api";
import catchError from "@/lib/utils/catch-error";
import CustomerDetails from "./_components/customer-details";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PER_PAGE = 10;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Customers");
  return { title: t("details_title") };
}

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

export default async function Page({ params, searchParams }: PageProps) {
  const [{ id }, query, t] = await Promise.all([params, searchParams, getTranslations("Customers")]);
  const back = { backHref: "/customers", backLabel: t("back_to_list") };
  if (!UUID.test(id)) return <PageErrorState {...back} />;
  const page = Math.max(1, Number(query.page) || 1);

  // getCustomerById answers 404 for staff accounts, so this page only ever shows customers
  const [[customer, customerError], [summary, summaryError], [orders, ordersError]] = await Promise.all([
    catchError(() => getCustomerById(id)),
    catchError(() => getCustomerSummary(id)),
    catchError(() => getOrders({ page, per_page: PER_PAGE, user_id: id })),
  ]);
  const error = customerError ?? summaryError ?? ordersError;
  if (error !== null) return <PageErrorState error={error} {...back} />;

  return (
    <CustomerDetails
      customer={customer!}
      summary={summary!}
      orders={orders!}
      pagination={{ currentPage: page, limit: PER_PAGE }}
    />
  );
}
