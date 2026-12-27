"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useForm, type UseFormReturn, useWatch } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { NONE, priceAfter } from "@/lib/schemas/product-package.schema";
import { type SteamEditionsFields, toPercent, useSteamEditionsSchema } from "@/lib/schemas/steam-game.schema";
import EditionBadges from "../../_components/edition-badges";
import Money from "../../_components/money";
import { useSaveSteamEditions } from "../../_hooks/use-steam-games";

/** Each edition's discount and visibility. The page's Save button submits it */
export default function EditionsForm({ game }: { game: SteamGameEditions }) {
  // Translation
  const t = useTranslations("SteamGames");

  // Save hook
  const { saveSteamEditions } = useSaveSteamEditions();

  // Schema and form
  const form = useForm<SteamEditionsFields>({
    resolver: zodResolver(useSteamEditionsSchema()),
    defaultValues: {
      editions: game.editions.map((e) => ({
        id: e.id,
        isActive: e.isActive,
        discountType: e.discount?.type ?? NONE,
        discountValue: String(e.discount?.value ?? ""),
      })),
    },
  });

  // Submit
  function onSubmit({ editions }: SteamEditionsFields) {
    saveSteamEditions({
      id: game.id,
      editions: editions.map(({ id, isActive, discountType, discountValue }) => ({
        id,
        isActive,
        discount: discountType === NONE ? null : { type: discountType, value: toPercent(discountValue) ?? 0 },
      })),
    });
  }

  return (
    <Form {...form}>
      <form id="editions-form" onSubmit={form.handleSubmit(onSubmit)}>
        <SectionCard title={t("editions_and_prices")}>
          <p className="text-xs leading-5 text-weaker">{t("profit_rules")}</p>
          <ul className="divide-y divide-border-default">
            {game.editions.map((edition, index) => (
              <EditionRow key={edition.id} form={form} index={index} edition={edition} />
            ))}
          </ul>
        </SectionCard>
      </form>
    </Form>
  );
}

function EditionRow({
  form,
  index,
  edition: e,
}: {
  form: UseFormReturn<SteamEditionsFields>;
  index: number;
  edition: AddedSteamEdition;
}) {
  const t = useTranslations("SteamGames");
  const ar = useLocale() === "ar";
  const row = useWatch({ control: form.control, name: `editions.${index}` });

  // The price the typed discount gives; the saved one while nothing changed
  const value = row.discountType === NONE ? null : toPercent(row.discountValue);
  const same =
    (row.discountType === NONE ? null : row.discountType) === (e.discount?.type ?? null) &&
    value === (e.discount?.value ?? null);
  const { fullPrice } = e;
  let { price } = e;
  if (!same) {
    price = fullPrice;
    // A discount never takes the price below the cost
    if (fullPrice !== null && e.cost !== null && row.discountType !== NONE && value)
      price = Math.min(
        fullPrice,
        Math.max(priceAfter(fullPrice, row.discountType, value), Math.ceil(e.cost)),
      );
  }

  return (
    <li className="space-y-4 py-5 last:pb-1">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold text-strong">
          {ar ? e.nameAr : e.nameEn}
          <EditionBadges edition={{ ...e, isActive: true }} />
        </div>
        <FormField
          control={form.control}
          name={`editions.${index}.isActive`}
          render={({ field }) => (
            <FormItem className="flex shrink-0 items-center gap-2">
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormLabel className="text-sm text-weak">
                {t(field.value ? "edition_on" : "edition_off")}
              </FormLabel>
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-2 items-start gap-3">
        <FormField
          control={form.control}
          name={`editions.${index}.discountType`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("discount")}</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger size="dashboard" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={NONE}>{t("no_discount")}</SelectItem>
                  <SelectItem value="PERCENT">{t("discount_percent")}</SelectItem>
                  <SelectItem value="FIXED">{t("discount_fixed")}</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
        {row.discountType === NONE ? null : (
          <FormField
            control={form.control}
            name={`editions.${index}.discountValue`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("discount_value")}</FormLabel>
                <FormControl>
                  <Input {...field} dir="ltr" inputMode="decimal" inputSize="dashboard" radius="sm" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>

      <dl className="grid grid-cols-3 gap-3 rounded-xl bg-surface-neutral p-3 text-xs sm:text-sm">
        <Money label={t("cost")} value={e.cost} />
        <Money
          label={t("customer_pays")}
          value={price}
          was={Math.max(e.compareAtPrice ?? 0, fullPrice ?? 0)}
          strong
        />
        <Money label={t("profit")} value={price !== null && e.cost !== null ? price - e.cost : null} profit />
      </dl>
    </li>
  );
}
