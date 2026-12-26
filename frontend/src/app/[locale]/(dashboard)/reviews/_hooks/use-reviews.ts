"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { deleteReviewService, moderateReviewService } from "@/lib/services/review.service";
import { callAction } from "@/lib/utils/call-action";

export function useReviewActions() {
  // Translation
  const t = useTranslations("Reviews.toasts");

  const moderate = useMutation({
    mutationFn: (vars: { id: string; status: ReviewStatus }) => callAction(moderateReviewService, vars),
    onSuccess: (_data, vars) => toast.success(t(vars.status)),
    onError: (error: Error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => callAction(deleteReviewService, { id }),
    onSuccess: () => toast.success(t("deleted")),
    onError: (error: Error) => toast.error(error.message),
  });
  return { moderate, remove };
}
