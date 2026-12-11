"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type { StorePageFields } from "@/lib/schemas/store-page.schema";
import {
  saveStorePageService,
  uploadPageImageService,
} from "@/lib/services/store-page.service";
import { callAction } from "@/lib/utils/call-action";

export function useSaveStorePage() {
  // Translation
  const t = useTranslations("StorePages.toasts");

  // Navigation
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: (values: StorePageFields & { key: StorePageKey }) =>
      callAction(saveStorePageService, values),
    onSuccess: () => {
      toast.success(t("saved"));
      router.refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveStorePage: mutate };
}

/** For the editor: uploads a picture and gives back its URL (the editor shows its own error) */
export function useUploadPageImage() {
  const { mutateAsync } = useMutation({
    mutationFn: (file: File) => callAction(uploadPageImageService, { file }),
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return {
    uploadPageImage: async (file: File) => (await mutateAsync(file)).url,
  };
}
