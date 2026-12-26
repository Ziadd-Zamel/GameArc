"use client";

import { Eye, FlaskConical } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import { OrderKindBadge } from "./order-kind-badge";
import { OrderStatusBadge } from "./order-status-badge";
import { OrdersFilters } from "./orders-filters";

const COLUMNS = [
  { headName: "Orders.number" },
  { headName: "Orders.customer", className: "text-start" },
  { headName: "Orders.product", className: "text-start" },
  { headName: "Orders.total" },
  { headName: "Orders.status_label" },
  { headName: "Orders.date" },
  { headName: "Orders.actions" },
];

interface OrdersTableProps {
  orders: OrderListItem[];
  counts: OrdersPage["counts"];
  responsePagination: Paginated<OrderListItem>["meta"];
  pagination: { currentPage: number; limit: number };
}

export default function OrdersTable({ orders, counts, pagination, responsePagination }: OrdersTableProps) {
  const t = useTranslations("Orders");
  const locale = useLocale();
  const format = useFormatter();
  const router = useRouter();

  return (
    <div className="relative">
      <PageHeader title={t("title")} description={t("description", { count: responsePagination.total })} />

      <OrdersFilters counts={counts} />

      <TableBuilder<OrderListItem>
        tableHeadNames={COLUMNS}
        pagination={responsePagination.total > pagination.limit ? pagination : undefined}
        totalPages={responsePagination.totalPages || 1}
        tableData={orders}
        renderRow={(order) => (
          <TableRow
            key={order.id}
            className="cursor-pointer"
            onClick={() => router.push(`/orders/${order.id}`)}
          >
            <TableCell>
              <div className="flex items-center justify-center gap-1.5 font-semibold text-strong" dir="ltr">
                #{order.number}
                {order.isTest ? (
                  <FlaskConical className="size-3.5 text-warning" aria-label={t("test")} />
                ) : null}
              </div>
            </TableCell>

            <TableCell className="text-start">
              <div className="flex flex-col items-start gap-0.5">
                <span className="font-semibold text-strong">{order.user.name || t("no_name")}</span>
                <span className="text-xs text-weaker" dir="ltr">
                  {order.user.email}
                </span>
              </div>
            </TableCell>

            <TableCell className="text-start">
              <div className="flex flex-col items-start gap-0.5">
                <span className="font-semibold text-strong">
                  {locale === "ar" ? order.productNameAr : order.productNameEn}
                </span>
                <span className="text-xs text-weaker">
                  {locale === "ar" ? order.packageNameAr : order.packageNameEn}
                  {order.quantity * order.deliverTimes > 1 ? ` × ${order.quantity * order.deliverTimes}` : ""}
                </span>
                <OrderKindBadge order={order} />
              </div>
            </TableCell>

            <TableCell>
              <span dir="ltr" className="font-semibold">
                {format.number(Number(order.totalPrice), { style: "currency", currency: order.currency })}
              </span>
              {order.discountKind && Number(order.discountAmount) > 0 ? (
                <span className="block text-xs text-success">
                  {t(`discount.${order.discountKind}`, { code: order.couponCode ?? "" })}
                </span>
              ) : null}
            </TableCell>

            <TableCell>
              <div className="flex justify-center">
                <OrderStatusBadge status={order.status} />
              </div>
            </TableCell>

            <TableCell>
              {format.dateTime(new Date(order.createdAt), { dateStyle: "medium", timeStyle: "short" })}
            </TableCell>

            <TableCell onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-center">
                <Button variant="ghost" size="icon-md" className="rounded-lg" aria-label={t("view")} asChild>
                  <Link href={`/orders/${order.id}`}>
                    <Eye className="size-4" />
                  </Link>
                </Button>
              </div>
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}
