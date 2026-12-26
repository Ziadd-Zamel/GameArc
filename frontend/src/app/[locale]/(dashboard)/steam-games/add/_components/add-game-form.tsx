"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { priceWithMargin } from "@/lib/schemas/product-package.schema";
import { type AddSteamGameFields, toPercent, useAddSteamGameSchema } from "@/lib/schemas/steam-game.schema";
import Money from "../../_components/money";
import { useAddSteamGame } from "../../_hooks/use-steam-games";
import GamePicture from "./game-picture";

/** What to sell of a game and the profit to keep, with the price each edition gets */
export default function AddGameForm({ game, onBack }: { game: SteamGameResult; onBack: () => void }) {
  // Translation
  const t = useTranslations("SteamGames");
  const format = useFormatter();
  const editions = game.editions.filter((e) => e.price !== null);

  // Add hook
  const { isPending, addSteamGame } = useAddSteamGame();

  // Schema and form
  const form = useForm<AddSteamGameFields>({
    resolver: zodResolver(useAddSteamGameSchema()),
    defaultValues: { marginPct: "", packageIds: editions.map((e) => e.packageId) },
  });
  const margin = toPercent(useWatch({ control: form.control, name: "marginPct" }));

  // Submit
  function onSubmit({ packageIds, marginPct }: AddSteamGameFields) {
    addSteamGame({ appId: game.appId, packageIds, marginPct: toPercent(marginPct) ?? 0 });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* The chosen game */}
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-surface-raised p-4">
          <GamePicture url={game.imageUrl} className="w-28 sm:w-40" />
          <div className="min-w-0 flex-1 space-y-1">
            <h3 dir="ltr" className="text-start text-base font-bold text-strong rtl:text-right">
              {game.name}
            </h3>
            <p className="text-xs leading-5 text-weaker">{t(game.ready ? "ready_note" : "texts_note")}</p>
          </div>
          <Button type="button" variant="outline" size="md" className="rounded-lg" onClick={onBack}>
            {t("other_game")}
          </Button>
        </div>

        {/* Profit */}
        <SectionCard title={t("your_profit")}>
          <FormField
            control={form.control}
            name="marginPct"
            render={({ field }) => (
              <FormItem className="max-w-sm">
                <FormLabel>{t("margin")}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    dir="ltr"
                    inputMode="decimal"
                    placeholder="15"
                    inputSize="dashboard"
                    radius="sm"
                  />
                </FormControl>
                <p className="text-xs leading-5 text-weaker">{t("margin_hint")}</p>
                <FormMessage />
              </FormItem>
            )}
          />
        </SectionCard>

        {/* Editions */}
        <SectionCard title={t("editions_to_sell")}>
          <FormField
            control={form.control}
            name="packageIds"
            render={({ field }) => (
              <FormItem>
                <ul className="divide-y divide-border-default">
                  {editions.map((e) => {
                    const price =
                      e.costEgp !== null && margin !== null ? priceWithMargin(e.costEgp, margin) : null;
                    return (
                      <li key={e.packageId}>
                        <label className="grid cursor-pointer gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_20rem] sm:items-center">
                          <span className="flex min-w-0 items-center gap-3 text-sm text-strong">
                            <Checkbox
                              checked={field.value.includes(e.packageId)}
                              onCheckedChange={(on) =>
                                field.onChange(
                                  on
                                    ? [...field.value, e.packageId]
                                    : field.value.filter((id) => id !== e.packageId),
                                )
                              }
                            />
                            <span className="flex min-w-0 flex-wrap items-center gap-2">
                              <bdi>{e.name}</bdi>
                              {!e.inStock ? (
                                <Badge variant="error" tone="subtle" shape="rounded">
                                  {t("out_of_stock")}
                                </Badge>
                              ) : e.discountPercent && e.discountEndsAt ? (
                                <Badge variant="success" tone="subtle" shape="rounded">
                                  {t("sale", {
                                    pct: e.discountPercent,
                                    date: format.dateTime(new Date(e.discountEndsAt), {
                                      day: "numeric",
                                      month: "short",
                                    }),
                                  })}
                                </Badge>
                              ) : null}
                            </span>
                          </span>
                          <dl className="grid grid-cols-3 gap-2 ps-8 text-xs sm:ps-0">
                            <Money label={t("cost")} value={e.costEgp} />
                            <Money label={t("customer_pays")} value={price} strong />
                            <Money
                              label={t("profit")}
                              value={price !== null && e.costEgp !== null ? price - e.costEgp : null}
                              profit
                            />
                          </dl>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                <FormMessage />
              </FormItem>
            )}
          />
        </SectionCard>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" className="rounded-lg" disabled={isPending}>
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {t("confirm")}
          </Button>
          <p className="text-xs leading-5 text-weaker">{t("add_hint")}</p>
        </div>
      </form>
    </Form>
  );
}
