"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import {
  createCategoryService,
  deleteCategoryService,
  sortCategoriesService,
  toggleCategoryService,
  updateCategoryService,
  uploadCategoryImageService,
} from "@/lib/services/category.service";
import { callAction } from "@/lib/utils/call-action";
import { DASHBOARD_PATH } from "@/config/routes";

type CategoryInput = Parameters<typeof createCategoryService>[0];

// Create category
export function useCreateCategory() {
  const t = useTranslations("Categories");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: CategoryInput) =>
      await callAction(createCategoryService, values),

    onSuccess: () => {
      toast.success(t("created"));
      router.push(`${DASHBOARD_PATH}/categories`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, createCategory: mutate };
}

// Update category
export function useUpdateCategory() {
  const t = useTranslations("Categories");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: CategoryInput & { id: string }) =>
      await callAction(updateCategoryService, values),

    onSuccess: () => {
      toast.success(t("updated"));
      router.push(`${DASHBOARD_PATH}/categories`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, updateCategory: mutate };
}

// The list's switches: active / shown on the home page
export function useToggleCategory() {
  const t = useTranslations("Categories");

  const { isPending, mutate, variables } = useMutation({
    mutationFn: async (params: {
      id: string;
      field: "isActive";
      value: boolean;
    }) => await callAction(toggleCategoryService, params),

    // The service refreshes the page data, so the switch follows on its own
    onSuccess: (_category, { field, value }) => {
      if (field === "isActive")
        toast.success(value ? t("activated") : t("deactivated"));
      else toast.success(value ? t("shown_on_home") : t("hidden_from_home"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    isPending,
    pending: isPending ? variables : undefined,
    toggleCategory: mutate,
  };
}

// Save the dragged order
export function useSortCategories() {
  const t = useTranslations("Categories");
  const router = useRouter();

  const { mutate } = useMutation({
    mutationFn: async (items: { id: string; sortOrder: number }[]) =>
      await callAction(sortCategoriesService, { items }),

    onSuccess: () => {
      toast.success(t("order_saved"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
      // Back to the saved order
      router.refresh();
    },
  });

  return { sortCategories: mutate };
}

// Delete category
export function useDeleteCategory() {
  const t = useTranslations("Categories");

  const { isPending, mutate } = useMutation({
    mutationFn: async (id: string) =>
      await callAction(deleteCategoryService, { id }),

    onSuccess: () => {
      toast.success(t("deleted"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, deleteCategory: mutate };
}

/** For ImageUploader: uploads and returns the stored path and URL, or throws the API's message */
export async function uploadCategoryImage(file: File) {
  return await callAction(uploadCategoryImageService, { file });
}
