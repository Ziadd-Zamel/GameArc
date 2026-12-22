"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import {
  createTrackingPixelService,
  deleteTrackingPixelService,
  updateTrackingPixelService,
} from "@/lib/services/tracking-pixel.service";
import { callAction } from "@/lib/utils/call-action";

export function useSaveTrackingPixel() {
  // Translation
  const t = useTranslations("Analytics.pixel_toasts");

  const { isPending, mutate } = useMutation({
    mutationFn: ({ id, ...body }: Partial<TrackingPixelBody> & { id?: string }) =>
      id
        ? callAction(updateTrackingPixelService, { id, ...body })
        : callAction(createTrackingPixelService, body as TrackingPixelBody),
    onSuccess: (_data, vars) => {
      toast.success(vars.id ? t("saved") : t("added"));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveTrackingPixel: mutate };
}

export function useTrackingPixelActions() {
  // Translation
  const t = useTranslations("Analytics.pixel_toasts");

  const remove = useMutation({
    mutationFn: (id: string) => callAction(deleteTrackingPixelService, { id }),
    onSuccess: () => toast.success(t("deleted")),
    onError: (error: Error) => toast.error(error.message),
  });
  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      callAction(updateTrackingPixelService, { id, isActive }),
    onSuccess: (_data, vars) => toast.success(vars.isActive ? t("turned_on") : t("turned_off")),
    onError: (error: Error) => toast.error(error.message),
  });
  return { remove, toggle };
}
