"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import { addSteamGameService, refreshSteamGamesService } from "@/lib/services/steam-game.service";
import { callAction } from "@/lib/utils/call-action";

// Add a game as a hidden product
export function useAddSteamGame() {
  const t = useTranslations("SteamGames");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: Parameters<typeof addSteamGameService>[0]) =>
      await callAction(addSteamGameService, values),

    // Next: check its page
    onSuccess: (product) => {
      toast.success(t("added", { name: product.nameEn }));
      router.push(`/products/add-edit-products/${product.id}?mode=view`);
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
