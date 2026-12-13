"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type {
  HomeFaqFields,
  HomeSeoInput,
} from "@/lib/schemas/home-page.schema";
import {
  createHomeFaqService,
  deleteHomeFaqService,
  saveHomeSectionService,
  saveHomeSeoService,
  sortHomeFaqsService,
  updateHomeFaqService,
} from "@/lib/services/home-page.service";
import { callAction } from "@/lib/utils/call-action";

export function useSaveHomeSection() {
  // Translation
  const t = useTranslations("HomePage.toasts");

  const { isPending, mutate } = useMutation({
    mutationFn: (values: {
      key: HomeSectionKey;
      isActive: boolean;
      ids: string[];
    }) => callAction(saveHomeSectionService, values),
    onSuccess: () => {
      toast.success(t("section_saved"));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveHomeSection: mutate };
}

export function useSaveHomeSeo() {
  // Translation
  const t = useTranslations("HomePage.toasts");

  const { isPending, mutate } = useMutation({
    mutationFn: (values: HomeSeoInput) =>
      callAction(saveHomeSeoService, values),
    onSuccess: () => {
      toast.success(t("seo_saved"));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveHomeSeo: mutate };
}

export function useSaveHomeFaq() {
  // Translation
  const t = useTranslations("HomePage.toasts");

  const { isPending, mutate } = useMutation({
    mutationFn: ({ id, ...values }: HomeFaqFields & { id?: string }) =>
      id
        ? callAction(updateHomeFaqService, { id, ...values })
        : callAction(createHomeFaqService, values),
    onSuccess: (_data, vars) => {
      toast.success(vars.id ? t("faq_saved") : t("faq_added"));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return { isPending, saveHomeFaq: mutate };
}

export function useHomeFaqActions() {
  // Translation
  const t = useTranslations("HomePage.toasts");

  const remove = useMutation({
    mutationFn: (id: string) => callAction(deleteHomeFaqService, { id }),
    onSuccess: () => toast.success(t("faq_deleted")),
    onError: (error: Error) => toast.error(error.message),
  });
  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      callAction(updateHomeFaqService, { id, isActive }),
    onError: (error: Error) => toast.error(error.message),
  });
  const sort = useMutation({
    mutationFn: (ids: string[]) => callAction(sortHomeFaqsService, { ids }),
    onError: (error: Error) => toast.error(error.message),
  });
  return { remove, toggle, sort };
}
