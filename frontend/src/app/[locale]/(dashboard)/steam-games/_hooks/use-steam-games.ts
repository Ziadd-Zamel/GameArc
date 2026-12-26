"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import {
  addSteamEditionsService,
  addSteamGameService,
  draftSteamGameService,
  findSteamGamesService,
  refreshSteamGamesService,
  saveSteamEditionsService,
} from "@/lib/services/steam-game.service";
import { callAction } from "@/lib/utils/call-action";

/** The games to pick from; throws the API's message */
export async function findSteamGames(search: string) {
  return (await callAction(findSteamGamesService, { search })).data;
}

// A chosen game's page, filled in
export function useDraftSteamGame() {
  const { isPending, mutate } = useMutation({
    mutationFn: async (appId: number) => await callAction(draftSteamGameService, { appId }),

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, draftSteamGame: mutate };
}

// Add a game with its page, editions and prices
export function useAddSteamGame() {
  const t = useTranslations("SteamGames");
  const router = useRouter();
  const queryClient = useQueryClient();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: Parameters<typeof addSteamGameService>[0]) =>
      await callAction(addSteamGameService, values),

    onSuccess: (product) => {
      toast.success(t("added", { name: product.nameEn }));
      void queryClient.invalidateQueries({ queryKey: ["steam-games"] });
      router.push(`/steam-games`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, addSteamGame: mutate };
}

// Add the ready games one by one; a game that fails is named and the others go on
export function useAddReadyGames() {
  const t = useTranslations("SteamGames");
  const queryClient = useQueryClient();
  const [done, setDone] = useState(0);

  const { isPending, mutate } = useMutation({
    mutationFn: async ({ games, marginPct }: { games: SteamGameResult[]; marginPct: number }) => {
      setDone(0);
      const failed: string[] = [];
      for (const game of games) {
        const packageIds = game.editions.filter((e) => e.price !== null).map((e) => e.packageId);
        try {
          await callAction(addSteamGameService, { appId: game.appId, packageIds, marginPct });
        } catch {
          failed.push(game.name);
        }
        setDone((n) => n + 1);
      }
      return { added: games.length - failed.length, failed };
    },

    onSuccess: ({ added, failed }) => {
      if (added) toast.success(t("added_count", { count: added }));
      if (failed.length) toast.error(t("not_added", { names: failed.join(", ") }));
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: ["steam-games"] }),
  });

  return { isPending, done, addReadyGames: mutate };
}

// Read today's cost and stock of the added games
export function useRefreshSteamGames() {
  const t = useTranslations("SteamGames");

  const { isPending, mutate } = useMutation({
    mutationFn: async () => await callAction(refreshSteamGamesService, {}),

    onSuccess: ({ games, prices }) => {
      toast.success(t("refreshed", { games, prices }));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, refreshSteamGames: mutate };
}

// Save the profit, discount and visibility of a game's editions
export function useSaveSteamEditions() {
  const t = useTranslations("SteamGames");

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: Parameters<typeof saveSteamEditionsService>[0]) =>
      await callAction(saveSteamEditionsService, values),

    // The service refreshes the page data, so the prices follow on their own
    onSuccess: () => {
      toast.success(t("editions_saved"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, saveSteamEditions: mutate };
}

// Sell more editions of an added game
export function useAddSteamEditions() {
  const t = useTranslations("SteamGames");

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: Parameters<typeof addSteamEditionsService>[0]) =>
      await callAction(addSteamEditionsService, values),

    onSuccess: () => {
      toast.success(t("edition_added"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, addSteamEditions: mutate };
}
