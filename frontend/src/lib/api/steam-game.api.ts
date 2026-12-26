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
