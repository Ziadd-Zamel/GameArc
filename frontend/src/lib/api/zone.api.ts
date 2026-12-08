import "server-only";

import { api } from "@/lib/connection/api-client";

interface ZonesQuery {
  page?: number;
  per_page?: number;
  search?: string;
  status?: ZoneStatus;
}

/** Zones are a handful of countries, so the default page of 100 covers them all (filters, selects). */
export async function getZones({
  page = 1,
  per_page = 100,
  search,
  status,
}: ZonesQuery = {}) {
  return api.get<Paginated<Zone>>("/zones", {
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

export async function getZoneById(id: string) {
  return api.get<Zone>(`/zones/${encodeURIComponent(id)}`);
}
