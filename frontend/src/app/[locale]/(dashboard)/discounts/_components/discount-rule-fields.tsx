"use client";

import { useTranslations } from "next-intl";
import type { Control } from "react-hook-form";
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

/** Amount or percent, how much, its cap and the order it needs: the same for coupons and the first purchase */
export default function DiscountRuleFields<T extends RuleFields>({
  control: formControl,
}: {
  control: Control<T>;
}) {
  const t = useTranslations("Discounts");
  // Both forms hold these four fields under the same names
  const control = formControl as unknown as Control<RuleFields>;
  const type = useWatch({ control, name: "type" });

  const amount = (
    name: "value" | "maxDiscount" | "minOrder",
    label: string,
    suffix: string,
    hint?: string,
  ) => (
    <FormField
      control={control}
      name={name}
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
        name="type"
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
      <div className={cn("grid items-start gap-4", type === "PERCENT" ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {amount("value", t("value"), type === "PERCENT" ? "%" : "EGP")}
        {type === "PERCENT" ? amount("maxDiscount", t("max_discount"), "EGP", t("empty_no_limit")) : null}
        {amount("minOrder", t("min_order"), "EGP", t("empty_any_order"))}
      </div>
    </div>
  );
}
