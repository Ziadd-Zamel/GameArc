"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

const VARIANT: Record<OrderStatus, "warning" | "info" | "primary" | "success" | "error" | "neutral"> = {
  PENDING_PAYMENT: "warning",
  PAID: "info",
  PROCESSING: "primary",
  COMPLETED: "success",
  FAILED: "error",
  REFUNDED: "neutral",
  CANCELED: "neutral",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const t = useTranslations("Orders.status");
  return (
    <Badge variant={VARIANT[status]} tone="subtle" shape="rounded">
      {t(status)}
    </Badge>
  );
}

const ATTEMPT_VARIANT: Record<OrderAttemptStatus, "warning" | "primary" | "success" | "error" | "neutral"> = {
  PROCESSING: "primary",
  COMPLETED: "success",
  FAILED: "error",
  REJECTED: "neutral",
  UNKNOWN: "warning",
};

export function AttemptStatusBadge({ status }: { status: OrderAttemptStatus }) {
  const t = useTranslations("Orders.attempt_status");
  return (
    <Badge variant={ATTEMPT_VARIANT[status]} tone="subtle" shape="rounded">
      {t(status)}
    </Badge>
  );
}
