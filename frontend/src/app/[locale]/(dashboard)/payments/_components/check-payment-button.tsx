"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { useCheckPayment } from "../_hooks/use-payments";

/** A page that never opened has nothing to ask about */
export default function CheckPaymentButton({ payment }: { payment: CardPayment }) {
  const t = useTranslations("Payments");
  const { isPending, checkPayment } = useCheckPayment();
  if (!payment.sessionId) return null;

  return (
    <Button
      variant="outline"
      size="sm"
      className="rounded-lg"
      disabled={isPending}
      onClick={() => checkPayment(payment.id)}
    >
      <RefreshCw className={cn("size-4", isPending && "animate-spin")} />
      {t("check_now")}
    </Button>
  );
}
