"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import {
  cancelOrderService,
  fulfillOrderService,
  markAttemptFailedService,
  markOrderPaidService,
  refreshOrderService,
  refundOrderService,
  retryOrderService,
  setOrderNoteService,
} from "@/lib/services/order.service";
import { callAction } from "@/lib/utils/call-action";

/** One mutation per order action; each refreshes the page on success (the service does it) */
function useOrderAction<I>(action: (input: I) => Promise<ServiceResult<OrderDetails>>, doneKey: string) {
  const t = useTranslations("Orders.toasts");
  const { isPending, mutate } = useMutation({
    mutationFn: async (input: I) => await callAction(action, input),
    onSuccess: () => toast.success(t(doneKey)),
    onError: (error: Error) => toast.error(error.message),
  });
  return { isPending, run: mutate };
}

export function useOrderActions() {
  return {
    markPaid: useOrderAction(markOrderPaidService, "marked_paid"),
    fulfill: useOrderAction(fulfillOrderService, "sent"),
    retry: useOrderAction(retryOrderService, "retried"),
    refresh: useOrderAction(refreshOrderService, "refreshing"),
    cancel: useOrderAction(cancelOrderService, "canceled"),
    refund: useOrderAction(refundOrderService, "refunded"),
    note: useOrderAction(setOrderNoteService, "note_saved"),
    attemptFailed: useOrderAction(markAttemptFailedService, "attempt_failed"),
  };
}
