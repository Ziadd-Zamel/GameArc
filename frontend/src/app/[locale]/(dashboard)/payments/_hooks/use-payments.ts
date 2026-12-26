"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { checkPaymentService, testJust2PayService } from "@/lib/services/payment.service";
import { updateSettingsService } from "@/lib/services/settings.service";
import { callAction } from "@/lib/utils/call-action";

// Ask Just2Pay about one payment
export function useCheckPayment() {
  const t = useTranslations("Payments");

  const { isPending, mutate } = useMutation({
    mutationFn: async (id: string) => await callAction(checkPaymentService, { id }),

    onSuccess: (payment) => {
      if (payment.issue) toast.error(payment.issue);
      else toast.success(t("checked", { status: t(`status.${payment.status}`) }));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, checkPayment: mutate };
}

// Does the key work, and can shoppers pay by card?
export function useTestJust2Pay() {
  const t = useTranslations("Payments");

  const { isPending, mutate } = useMutation({
    mutationFn: async () => await callAction(testJust2PayService, {}),

    onSuccess: ({ ok, accepts, error }) => {
      if (!ok) toast.error(t("test_failed", { error: error ?? "" }));
      else if (!accepts) toast.warning(t("test_unclear"));
      else if (accepts.length)
        toast.success(t("test_ok", { methods: accepts.map((m) => t(`method.${m}`)).join(" · ") }));
      else toast.error(t("test_none"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, testJust2Pay: mutate };
}

// Show or hide a provider in the store
export function useSwitchProvider() {
  const t = useTranslations("Payments");

  const { isPending, mutate } = useMutation({
    mutationFn: async (change: { just2payEnabled: boolean } | { cashlyEnabled: boolean }) =>
      await callAction(updateSettingsService, change),

    onSuccess: (_settings, change) => {
      if ("cashlyEnabled" in change) toast.success(t(change.cashlyEnabled ? "cashly_on" : "cashly_off"));
      else toast.success(t(change.just2payEnabled ? "switched_on" : "switched_off"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, switchProvider: mutate };
}
