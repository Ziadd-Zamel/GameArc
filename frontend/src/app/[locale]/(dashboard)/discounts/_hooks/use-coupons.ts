"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type { CouponBody } from "@/lib/schemas/coupon.schema";
import {
  createCouponService,
  deleteCouponService,
  updateCouponService,
  updateFirstPurchaseService,
} from "@/lib/services/coupon.service";
import { callAction } from "@/lib/utils/call-action";

export function useSaveCoupon() {
  // Translation
  const t = useTranslations("Discounts.toasts");

  const { isPending, mutate } = useMutation({
    mutationFn: ({ id, ...body }: CouponBody & { id?: string }) =>
      id ? callAction(updateCouponService, { id, ...body }) : callAction(createCouponService, body),
    onSuccess: (_data, vars) => {
      toast.success(vars.id ? t("saved") : t("added"));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveCoupon: mutate };
}

export function useCouponActions() {
  // Translation
  const t = useTranslations("Discounts.toasts");

  const remove = useMutation({
    mutationFn: (id: string) => callAction(deleteCouponService, { id }),
    onSuccess: () => toast.success(t("deleted")),
    onError: (error: Error) => toast.error(error.message),
  });
  const toggle = useMutation({
    mutationFn: (vars: { id: string; isActive: boolean }) => callAction(updateCouponService, vars),
    onSuccess: (_data, vars) => toast.success(vars.isActive ? t("turned_on") : t("turned_off")),
    onError: (error: Error) => toast.error(error.message),
  });
  return { remove, toggle };
}

export function useSaveFirstPurchase() {
  // Translation
  const t = useTranslations("Discounts.toasts");

  const { isPending, mutate } = useMutation({
    mutationFn: (values: Parameters<typeof updateFirstPurchaseService>[0]) =>
      callAction(updateFirstPurchaseService, values),
    onSuccess: () => {
      toast.success(t("first_saved"));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveFirstPurchase: mutate };
}
