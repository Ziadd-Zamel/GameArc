"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type { SettingsFields } from "@/lib/schemas/settings.schema";
import { updateSettingsService } from "@/lib/services/settings.service";
import { callAction } from "@/lib/utils/call-action";

export function useUpdateSettings() {
  const t = useTranslations("Settings");

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: SettingsFields) =>
      await callAction(updateSettingsService, {
        ...values,
        maxCostIncreasePct: Number(values.maxCostIncreasePct),
        maxOrderQuantity: Number(values.maxOrderQuantity),
        defaultMarginPct: Number(values.defaultMarginPct),
      }),

    onSuccess: () => {
      toast.success(t("saved"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, updateSettings: mutate };
}
