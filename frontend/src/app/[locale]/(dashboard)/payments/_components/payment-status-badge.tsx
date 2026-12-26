"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

export const PAYMENT_STATUS_VALUES: CardPaymentStatus[] = [
  "OPEN",
  "PROCESSING",
  "PAID",
  "FAILED",
  "EXPIRED",
  "CREATING",
];

const VARIANT: Record<CardPaymentStatus, "warning" | "primary" | "success" | "error" | "neutral"> = {
  CREATING: "neutral",
  OPEN: "warning",
  PROCESSING: "primary",
  PAID: "success",
  FAILED: "error",
  EXPIRED: "neutral",
};

export function PaymentStatusBadge({ status }: { status: CardPaymentStatus }) {
  const t = useTranslations("Payments.status");
  return (
    <Badge variant={VARIANT[status]} tone="subtle" shape="rounded">
      {t(status)}
    </Badge>
  );
}
