import "server-only";

import { api } from "@/lib/connection/api-client";

interface RegionsQuery {
  page?: number;
  per_page?: number;
  search?: string;
  status?: RegionStatus;
}

export async function getRegions({
  page = 1,
  per_page = 100,
  search,
  status,
}: RegionsQuery = {}) {
  return api.get<Paginated<Region>>("/regions", {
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

export async function getRegionById(id: string) {
  return api.get<Region>(`/regions/${encodeURIComponent(id)}`);
}
