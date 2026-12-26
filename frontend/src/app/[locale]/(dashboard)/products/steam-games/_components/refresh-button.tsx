"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { useRefreshSteamGames } from "../_hooks/use-steam-games";

/** Today's cost and stock of the added games now; the server also does it every 30 minutes */
export default function RefreshButton() {
  const t = useTranslations("SteamGames");
  const { isPending, refreshSteamGames } = useRefreshSteamGames();

  return (
    <Button
      variant="outline"
      size="md"
      className="rounded-lg"
      disabled={isPending}
      onClick={() => refreshSteamGames()}
    >
      <RefreshCw className={cn("size-4", isPending && "animate-spin")} />
      {t("refresh")}
    </Button>
  );
}
