import "server-only";

import { api } from "@/lib/connection/api-client";

/** The Steam games in the store */
export async function getAddedSteamGames({
  page,
  per_page,
  search,
  status,
}: {
  page: number;
  per_page: number;
  search?: string;
  status?: ProductStatus;
}) {
  return api.get<Paginated<AddedSteamGame>>("/steam-games/added", {
    query: {
      page,
      limit: per_page,
      search,
      isActive: status === "active" ? "true" : status === "inactive" ? "false" : undefined,
    },
  });
}

export async function getSteamGameEditions(id: string) {
  return api.get<SteamGameEditions>(`/steam-games/${encodeURIComponent(id)}/editions`);
}
