"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import {
  createProductService,
  deleteProductService,
  toggleProductService,
  updateProductService,
  uploadProductImageService,
} from "@/lib/services/product.service";
import { callAction } from "@/lib/utils/call-action";
import { DASHBOARD_PATH } from "@/config/routes";

type ProductInput = Parameters<typeof createProductService>[0];

// Create product
export function useCreateProduct() {
  const t = useTranslations("Products");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: ProductInput) =>
      await callAction(createProductService, values),

    // Next: its regions and packages
    onSuccess: (product) => {
      toast.success(t("created"));
      router.push(
        `${DASHBOARD_PATH}/products/add-edit-products/${product.id}?tab=packages`,
      );
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, createProduct: mutate };
}

// Update product
export function useUpdateProduct() {
  const t = useTranslations("Products");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: ProductInput & { id: string }) =>
      await callAction(updateProductService, values),

    onSuccess: () => {
      toast.success(t("updated"));
      router.push(`${DASHBOARD_PATH}/products`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, updateProduct: mutate };
}

// The list's quick actions: active / shown on the home page
export function useToggleProduct() {
  const t = useTranslations("Products");

  const { isPending, mutate } = useMutation({
    mutationFn: async (params: {
      id: string;
      field: "isActive";
      value: boolean;
    }) => await callAction(toggleProductService, params),

    // The service refreshes the page data, so the list follows on its own
    onSuccess: (_product, { field, value }) => {
      if (field === "isActive")
        toast.success(value ? t("activated") : t("deactivated"));
      else toast.success(value ? t("shown_on_home") : t("hidden_from_home"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, toggleProduct: mutate };
}

// Delete product
export function useDeleteProduct() {
  const t = useTranslations("Products");

  const { isPending, mutate } = useMutation({
    mutationFn: async (id: string) =>
      await callAction(deleteProductService, { id }),

    onSuccess: () => {
      toast.success(t("deleted"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, deleteProduct: mutate };
}

/** For ImageUploader: uploads and returns the stored path and URL, or throws the API's message */
export async function uploadProductImage(file: File) {
  return await callAction(uploadProductImageService, { file });
}
