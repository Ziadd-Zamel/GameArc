"use client";

import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";

/* An order's status as the kit's status badge, in the page's language (the order page and the account's order list). */
const LOOK: Record<
  OrderStatus,
  "awaiting" | "processing" | "completed" | "failed" | "refunded" | "cancelled"
> = {
  PENDING_PAYMENT: "awaiting",
  PAID: "processing",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  REFUNDED: "refunded",
  CANCELED: "cancelled",
};

function OrderStatusBadge({ status, size }: { status: OrderStatus; size?: "sm" | "md" }) {
  const t = useTranslations("Store.order.status");
  return (
    <Badge status={LOOK[status]} size={size}>
      {t(status)}
    </Badge>
  );
}

export { OrderStatusBadge };
