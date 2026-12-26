import "server-only";

import { api } from "@/lib/connection/api-client";
import { withFlag } from "@/lib/utils/region-flag";

interface ProductsQuery {
  page?: number;
  per_page?: number;
  search?: string;
  status?: ProductStatus;
  kind?: ProductKind;
  categoryId?: string;
  /** Leaves out the Steam games, which have a section of their own */
  withoutSteam?: boolean;
}

export async function getProducts({
  page = 1,
  per_page = 20,
  search,
  status,
  kind,
  categoryId,
  withoutSteam,
}: ProductsQuery = {}) {
  return api.get<Paginated<ProductListRow>>("/products", {
    query: {
      page,
      limit: per_page,
      search,
      kind,
      categoryId,
      withoutSteam: withoutSteam ? "true" : undefined,
      isActive: status === "active" ? "true" : status === "inactive" ? "false" : undefined,
    },
  });
}

export async function getProductById(id: string) {
  return api.get<Product>(`/products/${encodeURIComponent(id)}`);
}

/** The product's regions and packages, with region flags added here (server-only) */
export async function getProductPackages(id: string) {
  const result = await api.get<ProductPackagesTree>(`/products/${encodeURIComponent(id)}/packages`);
  if (!result.ok) return result;
  const tree = result.data;
  return {
    ...result,
    data: {
      ...tree,
      regions: tree.regions.map(withFlag),
      productRegions: tree.productRegions.map((link) => ({
        ...link,
        region: withFlag(link.region),
      })),
    },
  };
}
