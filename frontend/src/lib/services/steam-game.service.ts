"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  addSteamEditionsSchema,
  addSteamGameSchema,
  refreshSteamGamesSchema,
  saveSteamEditionsSchema,
} from "@/lib/schemas/steam-game.schema";

export const addSteamGameService = adminAction(addSteamGameSchema, async (data) =>
  api.post<{ id: string; nameEn: string; slug: string }>("/steam-games", { json: data }),
);

export const refreshSteamGamesService = adminAction(refreshSteamGamesSchema, async () =>
  api.post<{ games: number; prices: number }>("/steam-games/refresh"),
);

export const saveSteamEditionsService = adminAction(saveSteamEditionsSchema, async ({ id, editions }) =>
  api.put<AddedSteamGame>(`/steam-games/${id}/editions`, { json: { editions } }),
);

export const addSteamEditionsService = adminAction(addSteamEditionsSchema, async ({ id, ...data }) =>
  api.post<AddedSteamGame>(`/steam-games/${id}/editions`, { json: data }),
);
