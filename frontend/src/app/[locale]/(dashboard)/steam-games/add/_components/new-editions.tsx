"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form";
import type { AddSteamGameFields } from "@/lib/schemas/steam-game.schema";
import Money from "../../_components/money";

/** The editions to sell, with the price the profit rules give each one */
export default function NewEditions({
  form,
  game,
}: {
  form: UseFormReturn<AddSteamGameFields>;
  game: SteamGameResult;
}) {
  const t = useTranslations("SteamGames");
  const format = useFormatter();
  const editions = game.editions.filter((e) => e.price !== null);

  return (
    <Form {...form}>
      <SectionCard title={t("editions_to_sell")}>
        <p className="text-xs leading-5 text-weaker">{t("profit_rules")}</p>
        <FormField
          control={form.control}
          name="packageIds"
          render={({ field }) => (
            <FormItem>
              <ul className="divide-y divide-border-default">
                {editions.map((e) => {
                  const price = e.sellsFor;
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
    </Form>
  );
}
