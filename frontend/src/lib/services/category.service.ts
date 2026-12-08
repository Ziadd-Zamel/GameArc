"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  categoryIdSchema,
  categoryImageSchema,
  categoryToggleSchema,
  createCategorySchema,
  sortCategoriesSchema,
  updateCategorySchema,
} from "@/lib/schemas/category.schema";

export const createCategoryService = adminAction(
  createCategorySchema,
  async (data) => api.post<Category>("/categories", { json: data }),
);

export const updateCategoryService = adminAction(
  updateCategorySchema,
  async ({ id, ...data }) =>
    api.patch<Category>(`/categories/${id}`, { json: data }),
);

export const toggleCategoryService = adminAction(
  categoryToggleSchema,
  async ({ id, field, value }) =>
    api.patch<Category>(`/categories/${id}`, { json: { [field]: value } }),
);

export const sortCategoriesService = adminAction(
  sortCategoriesSchema,
  async (data) => api.put("/categories/sort", { json: data }),
);

// The API refuses to delete a category that still has subcategories
export const deleteCategoryService = adminAction(
  categoryIdSchema,
  async ({ id }) => api.delete(`/categories/${id}`),
);

/** Uploads a category picture; the form then saves its path with the category */
export const uploadCategoryImageService = adminAction(
  categoryImageSchema,
  async ({ file }) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<UploadedImage>("/uploads/images/categories", { body });
  },
);
