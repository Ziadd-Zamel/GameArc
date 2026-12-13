"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type { StoreContentFields } from "@/lib/schemas/store-content.schema";
import {
  createSlideService,
  deleteSlideService,
  sortSlidesService,
  updateSlideService,
  updateStoreContentService,
  uploadSlideImageService,
} from "@/lib/services/store-content.service";
import { callAction } from "@/lib/utils/call-action";

type SlideInput = Parameters<typeof createSlideService>[0];

export function useUpdateStoreContent() {
  const t = useTranslations("StoreContent.toasts");
  const { isPending, mutate } = useMutation({
    mutationFn: (values: StoreContentFields) =>
      callAction(updateStoreContentService, values),
    onSuccess: () => toast.success(t("content_saved")),
    onError: (error: Error) => toast.error(error.message),
  });
  return { isPending, save: mutate };
}

export function useSaveSlide() {
  const t = useTranslations("StoreContent.toasts");
  const { isPending, mutate } = useMutation({
    mutationFn: ({ id, ...data }: SlideInput & { id?: string }) =>
      id
        ? callAction(updateSlideService, { id, ...data })
        : callAction(createSlideService, data),
    onSuccess: (_data, vars) =>
      toast.success(vars.id ? t("slide_saved") : t("slide_added")),
    onError: (error: Error) => toast.error(error.message),
  });
  return { isPending, saveSlide: mutate };
}

export function useSlideActions() {
  const t = useTranslations("StoreContent.toasts");
  const remove = useMutation({
    mutationFn: (id: string) => callAction(deleteSlideService, { id }),
    onSuccess: () => toast.success(t("slide_deleted")),
    onError: (error: Error) => toast.error(error.message),
  });
  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      callAction(updateSlideService, { id, isActive }),
    onError: (error: Error) => toast.error(error.message),
  });
  const sort = useMutation({
    mutationFn: (ids: string[]) => callAction(sortSlidesService, { ids }),
    onError: (error: Error) => toast.error(error.message),
  });
  return { remove, toggle, sort };
}

export async function uploadSlideImage(file: File) {
  return await callAction(uploadSlideImageService, { file });
}
