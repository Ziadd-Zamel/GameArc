"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import {
  createAvatarService,
  deleteAvatarService,
  updateAvatarService,
  uploadAvatarImageService,
} from "@/lib/services/avatar.service";
import { callAction } from "@/lib/utils/call-action";

export function useSaveAvatar() {
  // Translation
  const t = useTranslations("Avatars.toasts");

  const { isPending, mutate } = useMutation({
    mutationFn: ({
      id,
      ...values
    }: {
      id?: string;
      imagePath: string;
      isActive: boolean;
    }) =>
      id
        ? callAction(updateAvatarService, { id, ...values })
        : callAction(createAvatarService, values),
    onSuccess: (_data, vars) => {
      toast.success(vars.id ? t("saved") : t("added"));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveAvatar: mutate };
}

export function useAvatarActions() {
  // Translation
  const t = useTranslations("Avatars.toasts");

  const remove = useMutation({
    mutationFn: (id: string) => callAction(deleteAvatarService, { id }),
    onSuccess: () => toast.success(t("deleted")),
    onError: (error: Error) => toast.error(error.message),
  });
  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      callAction(updateAvatarService, { id, isActive }),
    onError: (error: Error) => toast.error(error.message),
  });
  return { remove, toggle };
}

export async function uploadAvatarImage(file: File) {
  return await callAction(uploadAvatarImageService, { file });
}
