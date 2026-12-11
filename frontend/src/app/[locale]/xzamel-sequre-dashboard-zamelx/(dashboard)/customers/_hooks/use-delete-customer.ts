"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { deleteCustomerService } from "@/lib/services/customer.service";
import { callAction } from "@/lib/utils/call-action";

export function useDeleteCustomer() {
  const t = useTranslations("Customers");

  const { isPending, mutate } = useMutation({
    mutationFn: async (id: string) =>
      await callAction(deleteCustomerService, { id }),

    // The service refreshes the page data, so the row disappears on its own
    onSuccess: () => {
      toast.success(t("deleted"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { deleteCustomer: mutate, isPending };
}
