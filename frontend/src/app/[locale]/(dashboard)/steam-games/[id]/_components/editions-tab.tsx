"use client";

import { Loader2, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import Money from "../../_components/money";
import { useAddSteamEditions } from "../../_hooks/use-steam-games";
import EditionsForm from "./editions-form";

/** What the game sells, and the supplier's editions it could also sell */
export default function EditionsTab({ game }: { game: SteamGameEditions }) {
  const t = useTranslations("SteamGames");
  const { isPending, addSteamEditions } = useAddSteamEditions();
  // A new edition starts with the profit of the first one
  const marginPct = game.editions.find((e) => e.marginPct !== null)?.marginPct ?? 0;

  return (
    <div className="space-y-6">
      {/* A new edition makes a new row */}
      <EditionsForm key={game.editions.map((e) => e.id).join()} game={game} />

      {game.more.length ? (
        <SectionCard title={t("more_editions")}>
          <p className="text-xs leading-5 text-weaker">{t("more_editions_hint", { pct: marginPct })}</p>
          <ul className="divide-y divide-border-default">
            {game.more.map((e) => (
              <li key={e.packageId} className="flex items-center gap-4 py-3">
                <bdi className="min-w-0 flex-1 text-sm text-strong">{e.name}</bdi>
                <dl className="text-xs">
                  <Money label={t("cost")} value={e.costEgp} />
                </dl>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  className="shrink-0 rounded-lg"
                  disabled={isPending}
                  onClick={() => addSteamEditions({ id: game.id, packageIds: [e.packageId], marginPct })}
                >
                  {isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                  {t("add")}
                </Button>
              </li>
            ))}
          </ul>
        </SectionCard>
      ) : null}
    </div>
  );
}
