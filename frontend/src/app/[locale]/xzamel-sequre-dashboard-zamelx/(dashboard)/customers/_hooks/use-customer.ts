"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import type { CustomerFields } from "@/lib/schemas/customer.schema";
import {
  setCustomerStatusService,
  updateCustomerService,
} from "@/lib/services/customer.service";
import { toFullPhone } from "../_lib/customer-phone";
import { callAction } from "@/lib/utils/call-action";
import { DASHBOARD_PATH } from "@/config/routes";

type UpdateCustomerParams = CustomerFields & { id: string; dialCode: string };

export function useUpdateCustomer() {
  const t = useTranslations("Customers");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async ({ phone, dialCode, ...values }: UpdateCustomerParams) =>
      await callAction(updateCustomerService, {
        ...values,
        phone: toFullPhone(phone, dialCode),
      }),

    onSuccess: () => {
      toast.success(t("updated"));
      router.push(`${DASHBOARD_PATH}/customers`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    isPending,
    updateCustomer: mutate,
  };
}

export function useSetCustomerStatus() {
  const t = useTranslations("Customers");

  const { isPending, mutate } = useMutation({
    mutationFn: async (params: { id: string; isActive: boolean }) =>
      await callAction(setCustomerStatusService, params),

    // The service refreshes the page data, so the row updates on its own
    onSuccess: (customer) => {
      toast.success(customer.isActive ? t("unblocked") : t("blocked_success"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    isPending,
    setCustomerStatus: mutate,
  };
}
