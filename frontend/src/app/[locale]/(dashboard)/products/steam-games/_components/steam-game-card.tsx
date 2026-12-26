"use client";

import { Plus } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import AddGameDialog from "./add-game-dialog";

/** One game at the supplier: its editions, what each costs us today, and the way to add it */
export default function SteamGameCard({ game }: { game: SteamGameResult }) {
  const t = useTranslations("SteamGames");
  const format = useFormatter();
  const sold = game.editions.filter((e) => e.price !== null);

  return (
    <li className="flex flex-col gap-3 rounded-2xl bg-surface-raised p-4">
      <div className="flex items-start gap-3">
        {game.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- Steam's own picture, already small
          <img
            src={game.imageUrl}
            alt=""
            loading="lazy"
            className="aspect-[460/215] w-36 shrink-0 rounded-lg object-cover ring-1 ring-border-default"
          />
        ) : null}
        <div className="min-w-0 flex-1 space-y-1.5">
          <h4 dir="ltr" className="text-start text-sm font-semibold text-strong">
            {game.name}
          </h4>
          <p dir="ltr" className="text-start text-xs text-weaker">
            AppID {game.appId}
          </p>
          <Badge variant={game.ready ? "success" : "neutral"} tone="subtle" shape="rounded">
            {game.ready ? t("ready") : t("texts_needed")}
          </Badge>
        </div>
      </div>

      {sold.length === 0 ? (
        <p className="flex-1 text-sm text-weaker">{t("not_sold")}</p>
      ) : (
        <ul className="flex-1 divide-y divide-border-default">
          {sold.map((e) => (
            <li key={e.packageId} className="flex items-start justify-between gap-3 py-2 text-sm">
              <div className="min-w-0 space-y-1">
                <p dir="ltr" className="text-start text-strong">
                  {e.name}
                </p>
                {!e.inStock ? (
                  <Badge variant="error" tone="subtle" shape="rounded">
                    {t("out_of_stock")}
                  </Badge>
                ) : e.discountPercent && e.discountEndsAt ? (
                  <p className="text-xs text-success">
                    {t("sale", {
                      pct: e.discountPercent,
                      date: format.dateTime(new Date(e.discountEndsAt), { day: "numeric", month: "short" }),
                    })}
                  </p>
                ) : null}
              </div>
              <div className="shrink-0 text-end">
                <p className="text-xs text-weaker">{t("cost")}</p>
                {e.costEgp !== null ? (
                  <p dir="ltr" className="font-semibold tabular-nums text-strong">
                    {format.number(e.costEgp, { style: "currency", currency: "EGP" })}
                  </p>
                ) : null}
                <p dir="ltr" className="text-xs tabular-nums text-weaker">
                  {Number(e.price)} {e.currency}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {game.product ? (
        <Button variant="outline" size="md" className="w-full rounded-lg" asChild>
          <Link href={`/products/add-edit-products/${game.product.id}?mode=view`}>{t("open")}</Link>
        </Button>
      ) : sold.length > 0 ? (
        <AddGameDialog game={game} editions={sold}>
          <Button size="md" className="w-full rounded-lg">
            <Plus className="size-4" />
            {t("add")}
          </Button>
        </AddGameDialog>
      ) : null}
    </li>
  );
}
