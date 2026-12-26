"use client";

import { useTranslations } from "next-intl";
import type { Control, FieldValues } from "react-hook-form";
import { useWatch } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils/cn";

type RuleFields = { type: DiscountType; value: string; maxDiscount: string; minOrder: string };

/** A number input with its unit; also used for the coupon's use limits */
export function NumberInput({ suffix, ...props }: React.ComponentProps<typeof Input> & { suffix?: string }) {
  return (
    <div className="relative" dir="ltr">
      <Input
        {...props}
        dir="ltr"
        inputMode="decimal"
        inputSize="dashboard"
        radius="sm"
        className={suffix ? "pe-12" : undefined}
      />
      {suffix ? (
        <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm text-weaker">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

/**
 * Amount or percent, how much and its cap: the same for coupons and each first-purchase level (`prefix`: where the
 * fields sit in the form). The order it needs only for coupons: a level has its own limits.
 */
export default function DiscountRuleFields<T extends FieldValues>({
  control: formControl,
  prefix = "",
}: {
  control: Control<T>;
  prefix?: string;
}) {
  const t = useTranslations("Discounts");
  // Every form holds these fields under the same names, after its prefix
  const control = formControl as unknown as Control<RuleFields>;
  const at = <N extends keyof RuleFields>(name: N) => `${prefix}${name}` as N;
  const type = useWatch({ control, name: at("type") });

  const amount = (
    name: "value" | "maxDiscount" | "minOrder",
    label: string,
    suffix: string,
    hint?: string,
  ) => (
    <FormField
      control={control}
      name={at(name)}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <NumberInput {...field} suffix={suffix} />
          </FormControl>
          {hint ? <FormDescription>{hint}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <div className="space-y-4">
      <FormField
        control={control}
        name={at("type")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("type")}</FormLabel>
            <FormControl>
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                {(["FIXED", "PERCENT"] as const).map((v) => (
                  <label
                    key={v}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-semibold text-strong transition-colors",
                      field.value === v
                        ? "border-brand-primary bg-brand-primary-weakest"
                        : "border-border-default hover:bg-surface-neutral",
                    )}
                  >
                    <RadioGroupItem value={v} />
                    {t(`types.${v}`)}
                  </label>
                ))}
              </RadioGroup>
            </FormControl>
          </FormItem>
        )}
      />
      <div
        className={cn(
          "grid items-start gap-4",
          type === "PERCENT" && !prefix ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {amount("value", t("value"), type === "PERCENT" ? "%" : "EGP")}
        {type === "PERCENT" ? amount("maxDiscount", t("max_discount"), "EGP", t("empty_no_limit")) : null}
        {prefix ? null : amount("minOrder", t("min_order"), "EGP", t("empty_any_order"))}
      </div>
    </div>
  );
}
