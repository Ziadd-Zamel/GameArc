"use client";

import { useFormatter, useTranslations } from "next-intl";
import FilterSelect from "@/components/shared/filters/filter-select";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { OrderStatusBadge } from "../../orders/_components/order-status-badge";
import CheckPaymentButton from "./check-payment-button";
import { PAYMENT_STATUS_VALUES, PaymentStatusBadge } from "./payment-status-badge";

const COLUMNS = [
  { headName: "Payments.order" },
  { headName: "Payments.amount" },
  { headName: "Payments.payment", className: "text-start" },
  { headName: "Payments.reference", className: "text-start" },
  { headName: "Payments.order_status" },
  { headName: "Payments.date" },
  { headName: "Payments.actions" },
];
const STATUS_ITEMS = [
  { label: "Payments.all_statuses", value: "all" },
  ...PAYMENT_STATUS_VALUES.map((s) => ({ label: `Payments.status.${s}`, value: s })),
];
const ISSUE_ITEMS = [
  { label: "Payments.all_payments", value: "all" },
  { label: "Payments.only_issues", value: "true" },
];

interface PaymentsTableProps {
  payments: CardPaymentRow[];
  responsePagination: Paginated<CardPaymentRow>["meta"];
  pagination: { currentPage: number; limit: number };
}

export default function PaymentsTable({ payments, pagination, responsePagination }: PaymentsTableProps) {
  const t = useTranslations("Payments");
  const format = useFormatter();

  return (
    <div>
      <h3 className="text-base font-semibold text-strong">
        {t("list_title", { count: responsePagination.total })}
      </h3>
      <div className="flex w-full flex-col items-stretch gap-3 py-4 sm:flex-row sm:items-center">
        <FilterSelect filterItems={STATUS_ITEMS} filterName="status" placeholder={t("payment")} />
        <FilterSelect filterItems={ISSUE_ITEMS} filterName="issues" placeholder={t("all_payments")} />
      </div>
      <TableBuilder<CardPaymentRow>
        tableHeadNames={COLUMNS}
        pagination={responsePagination.total > pagination.limit ? pagination : undefined}
        totalPages={responsePagination.totalPages || 1}
        tableData={payments}
        renderRow={(p) => (
          <TableRow key={p.id}>
            <TableCell>
              <Link
                href={`/orders/${p.order.id}`}
                dir="ltr"
                className="font-semibold text-brand-primary underline"
              >
                #{p.order.number}
              </Link>
            </TableCell>
            <TableCell>
              <span dir="ltr" className="font-semibold">
                {format.number(Number(p.amount), { style: "currency", currency: p.currency })}
              </span>
            </TableCell>
            <TableCell className="text-start">
              <PaymentStatusBadge status={p.status} />
              {p.issue || p.reason ? (
                <span
                  dir="ltr"
                  className={`mt-1 block max-w-72 text-xs whitespace-normal ${p.issue ? "text-error" : "text-weaker"}`}
                >
                  {p.issue ?? p.reason}
                </span>
              ) : null}
            </TableCell>
            <TableCell className="text-start">
              <span dir="ltr" className="block text-xs text-weaker">
                {p.merchantReference}
              </span>
            </TableCell>
            <TableCell>
              <div className="flex justify-center">
                <OrderStatusBadge status={p.order.status} />
              </div>
            </TableCell>
            <TableCell>
              {format.dateTime(new Date(p.createdAt), { dateStyle: "medium", timeStyle: "short" })}
            </TableCell>
            <TableCell>
              <div className="flex justify-center">
                <CheckPaymentButton payment={p} />
              </div>
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}
