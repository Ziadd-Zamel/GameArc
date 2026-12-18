"use client";

import { Ban, CircleCheck, Edit, FlaskConical, Loader2 } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { ConfirmActionAlert } from "@/components/shared/dialogs/confirm-action-alert";
import PageHeader from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { ZoneWithFlag } from "@/components/shared/zone-with-flag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { OrderStatusBadge } from "../../../orders/_components/order-status-badge";
import { useSetCustomerStatus } from "../../_hooks/use-customer";

const ORDER_COLUMNS = [
  { headName: "Orders.number" },
  { headName: "Orders.product", className: "text-start" },
  { headName: "Orders.total" },
  { headName: "Orders.status_label" },
  { headName: "Orders.date" },
];

interface CustomerDetailsProps {
  customer: Customer;
  summary: CustomerSummary;
  orders: OrdersPage;
  pagination: { currentPage: number; limit: number };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm not-last:border-b not-last:border-border-default">
      <span className="shrink-0 text-weaker">{label}</span>
      <span className="min-w-0 text-end font-medium text-strong">{children}</span>
    </div>
  );
}

function Tile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-surface-raised p-4">
      <span className="text-sm text-weak">{label}</span>
      <span
        dir="ltr"
        className={cn("text-start text-2xl font-bold tabular-nums text-strong rtl:text-end", tone)}
      >
        {value}
      </span>
      {sub ? <span className="text-xs text-weaker">{sub}</span> : null}
    </div>
  );
}

function BlockButton({ customer }: { customer: Customer }) {
  const t = useTranslations("Customers");
  const router = useRouter();
  const { setCustomerStatus, isPending } = useSetCustomerStatus();
  const run = () =>
    setCustomerStatus(
      { id: customer.id, isActive: !customer.isActive },
      { onSuccess: () => router.refresh() },
    );

  if (!customer.isActive) {
    return (
      <Button size="lg" variant="outline" className="rounded-lg" disabled={isPending} onClick={run}>
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <CircleCheck className="size-4" />}
        {t("unblock")}
      </Button>
    );
  }
  return (
    <ConfirmActionAlert
      title={t("block_title", { name: customer.name || customer.email })}
      description={t("block_description")}
      confirmLabel={t("block")}
      cancelLabel={t("cancel")}
      confirmVariant="danger"
      isPending={isPending}
      onConfirm={run}
    >
      <Button
        size="lg"
        variant="outline"
        className="rounded-lg text-error hover:text-error"
        disabled={isPending}
      >
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <Ban className="size-4" />}
        {t("block")}
      </Button>
    </ConfirmActionAlert>
  );
}

export default function CustomerDetails({ customer, summary, orders, pagination }: CustomerDetailsProps) {
  const t = useTranslations("Customers");
  const tOrders = useTranslations("Orders");
  const format = useFormatter();
  const locale = useLocale();
  const router = useRouter();
  const money = (n: number | string, currency: string) =>
    format.number(Number(n), { style: "currency", currency });
  const date = (value: string | null, withTime = false) =>
    value
      ? format.dateTime(
          new Date(value),
          withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" },
        )
      : "—";

  const [mainSpent, ...otherSpent] = summary.spent;
  const delivered = summary.statuses.COMPLETED ?? 0;
  const failed = summary.statuses.FAILED ?? 0;
  const refunds = summary.statuses.REFUNDED ?? 0;
  const unpaid = (summary.statuses.PENDING_PAYMENT ?? 0) + (summary.statuses.CANCELED ?? 0);
  const name = customer.name || customer.email;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={[{ label: t("title"), href: `/customers` }, { label: name }]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="lg" variant="outline" className="rounded-lg" asChild>
              <Link href={`/customers/add-edit-customer/${customer.id}`}>
                <Edit className="size-4" />
                {t("edit")}
              </Link>
            </Button>
            <BlockButton customer={customer} />
          </div>
        }
      />

      {!customer.isActive && (
        <div className="rounded-2xl bg-red-weakest p-4 text-sm font-medium text-red">
          {t("blocked_notice")}
        </div>
      )}

      {/* What they bought */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          label={t("total_spent")}
          value={mainSpent ? money(mainSpent.amount, mainSpent.currency) : "0"}
          sub={
            otherSpent.map((s) => money(s.amount, s.currency)).join(" · ") ||
            (summary.refunded.length
              ? t("refunded_sum", {
                  amount: summary.refunded.map((r) => money(r.amount, r.currency)).join(" · "),
                })
              : undefined)
          }
          tone="text-success"
        />
        <Tile
          label={t("orders_count")}
          value={format.number(summary.orders)}
          sub={t("orders_breakdown", { delivered, failed, refunds, unpaid })}
        />
        <Tile
          label={t("average_order")}
          value={
            mainSpent && mainSpent.orders
              ? money(mainSpent.amount / mainSpent.orders, mainSpent.currency)
              : "—"
          }
        />
        <Tile
          label={t("last_order")}
          value={date(summary.lastOrderAt)}
          sub={summary.firstOrderAt ? t("first_order", { date: date(summary.firstOrderAt) }) : undefined}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        {/* Who they are */}
        <SectionCard title={t("profile")}>
          <Row label={t("name")}>{customer.name || t("no_name")}</Row>
          <Row label={t("email")}>
            <span dir="ltr">{customer.email}</span>
          </Row>
          <Row label={t("phone")}>
            {customer.phone ? (
              <span className="flex items-center justify-end gap-2">
                <span dir="ltr">{customer.phone}</span>
                <Badge
                  variant={customer.isPhoneVerified ? "success" : "neutral"}
                  tone="subtle"
                  shape="rounded"
                >
                  {customer.isPhoneVerified ? t("verified") : t("not_verified")}
                </Badge>
              </span>
            ) : (
              "—"
            )}
          </Row>
          <Row label={t("zone")}>
            <span className="inline-flex justify-end">
              <ZoneWithFlag zone={customer.zone} />
            </span>
          </Row>
          <Row label={t("joined")}>{date(customer.createdAt)}</Row>
          <Row label={t("status")}>
            <Badge variant={customer.isActive ? "success" : "error"} tone="subtle" shape="rounded">
              {customer.isActive ? t("active") : t("blocked")}
            </Badge>
          </Row>
          {summary.testOrders > 0 && (
            <Row label={t("test_orders")}>
              <span className="inline-flex items-center gap-1">
                <FlaskConical className="size-3.5 text-warning" />
                {summary.testOrders}
              </span>
            </Row>
          )}
          <div className="pt-3">
            <Link
              href={`/activity?search=${encodeURIComponent(customer.email)}`}
              className="text-sm font-medium text-brand-primary hover:underline"
            >
              {t("see_logs")}
            </Link>
          </div>
        </SectionCard>

        {/* Their orders */}
        <SectionCard title={t("orders_title", { count: orders.meta.total })}>
          <TableBuilder<OrderListItem>
            tableHeadNames={ORDER_COLUMNS}
            pagination={orders.meta.total > pagination.limit ? pagination : undefined}
            totalPages={orders.meta.totalPages || 1}
            tableData={orders.data}
            renderRow={(order) => (
              <TableRow
                key={order.id}
                className="cursor-pointer"
                onClick={() => router.push(`/orders/${order.id}`)}
              >
                <TableCell>
                  <div
                    className="flex items-center justify-center gap-1.5 font-semibold text-strong"
                    dir="ltr"
                  >
                    #{order.number}
                    {order.isTest ? (
                      <FlaskConical className="size-3.5 text-warning" aria-label={tOrders("test")} />
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="text-start">
                  <div className="flex flex-col items-start gap-0.5">
                    <span className="font-semibold text-strong">
                      {locale === "ar" ? order.productNameAr : order.productNameEn}
                    </span>
                    <span className="text-xs text-weaker">
                      {locale === "ar" ? order.packageNameAr : order.packageNameEn}
                      {order.quantity > 1 ? ` × ${order.quantity}` : ""}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span dir="ltr" className="font-semibold">
                    {money(order.totalPrice, order.currency)}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex justify-center">
                    <OrderStatusBadge status={order.status} />
                  </div>
                </TableCell>
                <TableCell>{date(order.createdAt, true)}</TableCell>
              </TableRow>
            )}
          />
        </SectionCard>
      </div>
    </div>
  );
}
