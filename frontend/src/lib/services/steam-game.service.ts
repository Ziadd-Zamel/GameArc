"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  addSteamEditionsSchema,
  addSteamGameSchema,
  draftSteamGameSchema,
  findSteamGamesSchema,
  refreshSteamGamesSchema,
  saveSteamEditionsSchema,
} from "@/lib/schemas/steam-game.schema";

/** The supplier's games by name or AppID; with nothing typed, the ones whose pages are written */
export const findSteamGamesService = adminAction(
  findSteamGamesSchema,
  async ({ search }) =>
    search
      ? api.get<{ data: SteamGameResult[] }>("/steam-games", { query: { search } })
      : api.get<{ data: SteamGameResult[] }>("/steam-games/ready"),
  { readOnly: true },
);

export const draftSteamGameService = adminAction(
  draftSteamGameSchema,
  async (data) => api.post<SteamGameDraft>("/steam-games/draft", { json: data }),
  { readOnly: true },
);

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
