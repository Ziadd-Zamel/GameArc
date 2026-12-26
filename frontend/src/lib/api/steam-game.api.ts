import "server-only";

import { api } from "@/lib/connection/api-client";

/** GalaxyLink's Steam games by name or AppID, with today's cost */
export async function searchSteamGames({ search, page }: { search: string; page: number }) {
  return api.get<{ data: SteamGameResult[]; meta: { page: number; limit: number; total: number } }>(
    "/steam-games",
    { query: { search, page } },
  );
}

/** The games whose pages are already written */
export async function getReadySteamGames() {
  return api.get<{ data: SteamGameResult[]; meta?: undefined }>("/steam-games/ready");
}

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
