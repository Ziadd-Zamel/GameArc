"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import {
  addSteamEditionsService,
  addSteamGameService,
  refreshSteamGamesService,
  saveSteamEditionsService,
} from "@/lib/services/steam-game.service";
import { callAction } from "@/lib/utils/call-action";

// Add a game as a hidden product
export function useAddSteamGame() {
  const t = useTranslations("SteamGames");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: Parameters<typeof addSteamGameService>[0]) =>
      await callAction(addSteamGameService, values),

    // Next: check it, then show it
    onSuccess: (product) => {
      toast.success(t("added", { name: product.nameEn }));
      router.push(`/steam-games/${product.id}`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, addSteamGame: mutate };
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
