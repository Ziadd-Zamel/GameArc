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

function OrderStatusBadge({
  status,
  size,
  refused,
  waitingFor,
}: {
  status: OrderStatus;
  size?: "sm" | "md";
  /** Unpaid because its last payment was refused, cancelled or ran out */
  refused?: boolean;
  /** A Steam gift that waits for the customer */
  waitingFor?: MyOrder["waitingFor"];
}) {
  const t = useTranslations("Store.order.status");
  if (refused && status === "PENDING_PAYMENT")
    return (
      <Badge status="failed" size={size}>
        {t("REFUSED")}
      </Badge>
    );
  if (waitingFor && status === "PROCESSING")
    return (
      <Badge status="awaiting" size={size}>
        {t(waitingFor)}
      </Badge>
    );
  return (
    <Badge status={LOOK[status]} size={size}>
      {t(status)}
    </Badge>
  );
}

export { OrderStatusBadge };
