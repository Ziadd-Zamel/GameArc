import { getTranslations } from "next-intl/server";
import PageHeader from "@/components/shared/page-header";
import { TableErrorState } from "@/components/shared/table/table-states";
import { getCardPayments, getPaymentProviders } from "@/lib/api/payment.api";
import catchError from "@/lib/utils/catch-error";
import PaymentsTable from "./payments-table";
import ProviderCards from "./provider-cards";

interface PaymentsPageProps {
  page: number;
  per_page: number;
  status?: CardPaymentStatus;
  issues?: "true";
}

/** The ways to pay (set up on the server, switched on here) and every card payment */
export default async function PaymentsPage({ page, per_page, status, issues }: PaymentsPageProps) {
  const t = await getTranslations("Payments");
  const [[providers, providersError], [payments, paymentsError]] = await Promise.all([
    catchError(() => getPaymentProviders()),
    catchError(() => getCardPayments({ page, per_page, status, issues })),
  ]);
  if (providersError !== null) return <TableErrorState error={providersError} />;
  if (paymentsError !== null) return <TableErrorState error={paymentsError} />;

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      <ProviderCards providers={providers} />
      <PaymentsTable
        payments={payments.data}
        responsePagination={payments.meta}
        pagination={{ currentPage: page, limit: per_page }}
      />
    </div>
  );
}
