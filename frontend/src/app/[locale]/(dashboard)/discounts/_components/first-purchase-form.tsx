"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFieldArray, useForm } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { type FirstPurchaseFields, MAX_LEVELS, useFirstPurchaseSchema } from "@/lib/schemas/coupon.schema";
import { useSaveFirstPurchase } from "../_hooks/use-coupons";
import DiscountRuleFields, { NumberInput } from "./discount-rule-fields";

const NEW_LEVEL: FirstPurchaseFields["levels"][number] = {
  from: "",
  to: "",
  type: "FIXED",
  value: "",
  maxDiscount: "",
};

/** The discount every new customer gets once, on the first order they pay; each order size can have its own */
export default function FirstPurchaseForm({
  settings,
  canEdit,
}: {
  settings: StoreSettings;
  canEdit: boolean;
}) {
  // Translation
  const t = useTranslations("Discounts");

  // Save hook
  const { isPending, saveFirstPurchase } = useSaveFirstPurchase();

  // Schema and form
  const form = useForm<FirstPurchaseFields>({
    resolver: zodResolver(useFirstPurchaseSchema()),
    defaultValues: {
      enabled: settings.firstPurchaseEnabled,
      levels: settings.firstPurchaseLevels.length
        ? settings.firstPurchaseLevels.map((l) => ({
            from: l.from ? String(l.from) : "",
            to: l.to === null ? "" : String(l.to),
            type: l.type,
            value: String(l.value),
            maxDiscount: l.maxDiscount === null ? "" : String(l.maxDiscount),
          }))
        : [NEW_LEVEL],
      topupsOnly: settings.firstPurchaseTopupsOnly,
    },
  });

  const levels = useFieldArray({ control: form.control, name: "levels" });

  // Submit
  function onSubmit(v: FirstPurchaseFields) {
    saveFirstPurchase({
      firstPurchaseEnabled: v.enabled,
      firstPurchaseLevels: v.levels.map((l) => ({
        from: Number(l.from || 0),
        to: l.to ? Number(l.to) : null,
        type: l.type,
        value: Number(l.value),
        maxDiscount: l.type === "PERCENT" && l.maxDiscount ? Number(l.maxDiscount) : null,
      })),
      firstPurchaseTopupsOnly: v.topupsOnly,
    });
  }

  const toggle = (name: "enabled" | "topupsOnly", label: string, hint: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex items-start justify-between gap-4 rounded-xl bg-surface-neutral p-3">
          <div className="space-y-1">
            <FormLabel className="text-strong">{label}</FormLabel>
            <FormDescription>{hint}</FormDescription>
          </div>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  );

  const limit = (name: `levels.${number}.from` | `levels.${number}.to`, label: string, hint: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <NumberInput {...field} suffix="EGP" />
          </FormControl>
          <FormDescription>{hint}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <SectionCard title={t("first_title")}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <fieldset disabled={!canEdit || isPending} className="space-y-4">
            {toggle("enabled", t("first_enabled"), t("first_enabled_hint"))}
            {levels.fields.map((level, i) => (
              <div key={level.id} className="space-y-4 rounded-xl border border-border-default p-3 sm:p-4">
                <div className="flex min-h-9 items-center justify-between gap-3">
                  <p className="text-sm font-bold text-strong">{t("level", { number: i + 1 })}</p>
                  {levels.fields.length > 1 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t("level_remove", { number: i + 1 })}
                      onClick={() => levels.remove(i)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  ) : null}
                </div>
                <div className="grid items-start gap-4 sm:grid-cols-2">
                  {limit(`levels.${i}.from`, t("level_from"), t("level_from_hint"))}
                  {limit(`levels.${i}.to`, t("level_to"), t("level_to_hint"))}
                </div>
                <DiscountRuleFields control={form.control} prefix={`levels.${i}.`} />
              </div>
            ))}
            {canEdit && levels.fields.length < MAX_LEVELS ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                className="rounded-lg"
                onClick={() =>
                  levels.append({ ...NEW_LEVEL, from: form.getValues("levels").at(-1)?.to ?? "" })
                }
              >
                <Plus className="size-4" />
                {t("level_add")}
              </Button>
            ) : null}
            {toggle("topupsOnly", t("first_topups_only"), t("first_topups_only_hint"))}
            <p className="text-xs leading-5 text-weaker">{t("safety_note")}</p>
            {canEdit ? (
              <Button type="submit" size="md" className="rounded-lg">
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {t("save")}
              </Button>
            ) : null}
          </fieldset>
        </form>
      </Form>
    </SectionCard>
  );
}
