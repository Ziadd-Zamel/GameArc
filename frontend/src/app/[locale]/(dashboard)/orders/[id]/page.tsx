import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getOrderById } from "@/lib/api/order.api";
import catchError from "@/lib/utils/catch-error";
import OrderDetailsView from "./_components/order-details";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Orders");
  return { title: t("details_title") };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations("Orders");
  if (!UUID.test(id)) return <PageErrorState backHref="/orders" backLabel={t("back_to_list")} />;

  const [order, error] = await catchError(() => getOrderById(id));
  if (error !== null)
    return <PageErrorState error={error} backHref="/orders" backLabel={t("back_to_list")} />;
  return <OrderDetailsView order={order} />;
}
