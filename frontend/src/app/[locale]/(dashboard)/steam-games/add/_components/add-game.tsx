"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import AddGameForm from "./add-game-form";
import GamePicture from "./game-picture";

/** The found games, one per line; choosing one opens its form in their place */
export default function AddGame({ games, children }: { games: SteamGameResult[]; children: ReactNode }) {
  const t = useTranslations("SteamGames");
  const [chosen, setChosen] = useState<SteamGameResult | null>(null);

  if (chosen) return <AddGameForm game={chosen} onBack={() => setChosen(null)} />;

  return (
    <div className="space-y-4">
      {children}
      {games.length ? (
        <ul className="divide-y divide-border-default rounded-2xl bg-surface-raised px-4">
          {games.map((game) => {
            const sold = game.editions.some((e) => e.price !== null);
            return (
              <li key={game.appId} className="flex items-center gap-3 py-3">
                <GamePicture url={game.imageUrl} className="w-20 sm:w-28" />
                <div className="min-w-0 flex-1 space-y-1">
                  <p dir="ltr" className="text-start text-sm font-semibold text-strong rtl:text-right">
                    {game.name}
                  </p>
                  {game.ready ? (
                    <Badge variant="success" tone="subtle" shape="rounded">
                      {t("ready")}
                    </Badge>
                  ) : null}
                </div>
                {game.product ? (
                  <Button variant="ghost" size="md" className="shrink-0 rounded-lg" asChild>
                    <Link href={`/steam-games/${game.product.id}`}>{t("already_added")}</Link>
                  </Button>
                ) : sold ? (
                  <Button
                    size="md"
                    className="shrink-0 rounded-lg"
                    onClick={() => {
                      setChosen(game);
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    <Plus className="size-4" />
                    {t("choose")}
                  </Button>
                ) : (
                  <span className="shrink-0 text-xs text-weaker">{t("not_sold")}</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
