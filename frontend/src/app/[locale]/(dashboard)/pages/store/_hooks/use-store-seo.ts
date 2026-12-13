"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type { StoreSeoInput } from "@/lib/schemas/seo.schema";
import { updateStoreSeoService } from "@/lib/services/settings.service";
import { callAction } from "@/lib/utils/call-action";

export function useSaveStoreSeo() {
  // Translation
  const t = useTranslations("StoreSeo.toasts");

  const { isPending, mutate } = useMutation({
    mutationFn: (values: StoreSeoInput) =>
      callAction(updateStoreSeoService, values),
    onSuccess: () => {
      toast.success(t("saved"));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveStoreSeo: mutate };
}
