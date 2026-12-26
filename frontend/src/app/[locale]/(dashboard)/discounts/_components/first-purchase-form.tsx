"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { type FirstPurchaseFields, useFirstPurchaseSchema } from "@/lib/schemas/coupon.schema";
import { useSaveFirstPurchase } from "../_hooks/use-coupons";
import DiscountRuleFields from "./discount-rule-fields";

/** The discount every new customer gets once, on the first order they pay */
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
      type: settings.firstPurchaseType,
      value: String(settings.firstPurchaseValue),
      maxDiscount: settings.firstPurchaseMaxDiscount ? String(settings.firstPurchaseMaxDiscount) : "",
      minOrder: settings.firstPurchaseMinOrder ? String(settings.firstPurchaseMinOrder) : "",
      topupsOnly: settings.firstPurchaseTopupsOnly,
    },
  });

  // Submit
  function onSubmit(v: FirstPurchaseFields) {
    saveFirstPurchase({
      firstPurchaseEnabled: v.enabled,
      firstPurchaseType: v.type,
      firstPurchaseValue: Number(v.value),
      firstPurchaseMaxDiscount: v.type === "PERCENT" && v.maxDiscount ? Number(v.maxDiscount) : null,
      firstPurchaseMinOrder: Number(v.minOrder || 0),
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

  return (
    <SectionCard title={t("first_title")}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <fieldset disabled={!canEdit || isPending} className="space-y-4">
            {toggle("enabled", t("first_enabled"), t("first_enabled_hint"))}
            <DiscountRuleFields control={form.control} />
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
