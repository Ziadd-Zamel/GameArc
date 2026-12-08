import "server-only";

import { api } from "@/lib/connection/api-client";

interface CategoriesQuery {
  page?: number;
  per_page?: number;
  search?: string;
  status?: CategoryStatus;
}

export async function getCategories({
  page = 1,
  per_page = 20,
  search,
  status,
}: CategoriesQuery = {}) {
  return api.get<Paginated<CategoryListItem>>("/categories", {
    query: {
      page,
      limit: per_page,
      search,
      isActive:
        status === "active"
          ? "true"
          : status === "inactive"
            ? "false"
            : undefined,
    },
  });
}

export async function getCategoryById(id: string) {
  return api.get<Category>(`/categories/${encodeURIComponent(id)}`);
}
