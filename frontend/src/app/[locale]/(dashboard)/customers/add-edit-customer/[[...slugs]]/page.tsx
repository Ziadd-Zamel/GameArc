import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getCustomerById } from "@/lib/api/customer.api";
import catchError from "@/lib/utils/catch-error";
import CustomerForm from "./_components/customer-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Customers");
  return { title: t("edit_title") };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slugs?: string[] }>;
}) {
  const resolvedParams = await params;
  const customerId = resolvedParams.slugs?.[0];
  const t = await getTranslations("Customers");

  // Customers sign up in the app, so this page only edits
  if (!customerId) {
    return (
      <PageErrorState backHref="/customers" backLabel={t("back_to_list")} />
    );
  }

  const [customer, error] = await catchError(() => getCustomerById(customerId));
  if (error !== null) {
    return (
      <PageErrorState
        error={error}
        backHref="/customers"
        backLabel={t("back_to_list")}
      />
    );
  }

  return <CustomerForm customer={customer} />;
}
