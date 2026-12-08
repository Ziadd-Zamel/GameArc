"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  createProductSchema,
  productIdSchema,
  productImageSchema,
  productToggleSchema,
  updateProductSchema,
} from "@/lib/schemas/product.schema";

export const createProductService = adminAction(
  createProductSchema,
  async (data) => api.post<Product>("/products", { json: data }),
);

export const updateProductService = adminAction(
  updateProductSchema,
  async ({ id, ...data }) =>
    api.patch<Product>(`/products/${id}`, { json: data }),
);

export const toggleProductService = adminAction(
  productToggleSchema,
  async ({ id, field, value }) =>
    api.patch<Product>(`/products/${id}`, { json: { [field]: value } }),
);

// Deletes the product and its pictures
export const deleteProductService = adminAction(
  productIdSchema,
  async ({ id }) => api.delete(`/products/${id}`),
);

/** Uploads one of a product's pictures; the form then saves its path with the product */
export const uploadProductImageService = adminAction(
  productImageSchema,
  async ({ file }) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<UploadedImage>("/uploads/images/products", { body });
  },
);
