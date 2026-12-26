"use client";

import { useFormatter, useTranslations } from "next-intl";
import { type UseFormReturn, useWatch } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { priceWithMargin } from "@/lib/schemas/product-package.schema";
import { type AddSteamGameFields, toPercent } from "@/lib/schemas/steam-game.schema";
import Money from "../../_components/money";

/** The profit to keep and the editions to sell, with the price each one gets */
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
  const margin = toPercent(useWatch({ control: form.control, name: "marginPct" }));

  return (
    <Form {...form}>
      <div className="space-y-6">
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
      </div>
    </Form>
  );
}
