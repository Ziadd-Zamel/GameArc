"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import { addSteamGameSchema, refreshSteamGamesSchema } from "@/lib/schemas/steam-game.schema";

export const addSteamGameService = adminAction(addSteamGameSchema, async (data) =>
  api.post<{ id: string; nameEn: string; slug: string }>("/steam-games", { json: data }),
);

export const refreshSteamGamesService = adminAction(refreshSteamGamesSchema, async () =>
  api.post<{ games: number; prices: number }>("/steam-games/refresh"),
);
