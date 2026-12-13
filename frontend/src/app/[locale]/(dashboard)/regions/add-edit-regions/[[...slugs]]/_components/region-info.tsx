"use client";

import { useTranslations } from "next-intl";
import type { FieldPath, UseFormReturn } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { RegionFields } from "@/lib/schemas/region.schema";

type RegionInfoProps = {
  form: UseFormReturn<RegionFields>;
  disabled?: boolean;
};

/** The country's name in a language, or undefined when the code isn't a country (MENA, EU…). */
function countryName(code: string, language: "en" | "ar") {
  if (!/^[A-Z]{2}$/.test(code)) return undefined;
  try {
    const name = new Intl.DisplayNames([language], { type: "region" }).of(code);
    return name && name !== code ? name : undefined;
  } catch {
    return undefined;
  }
}

function RegionTextField({
  form,
  disabled,
  name,
  label,
  placeholder,
  ltr,
  onBlur,
}: RegionInfoProps & {
  name: Exclude<FieldPath<RegionFields>, "isActive">;
  label: string;
  placeholder: string;
  ltr?: boolean;
  onBlur?: () => void;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="w-full">
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              {...field}
              onBlur={() => {
                field.onBlur();
                onBlur?.();
              }}
              dir={ltr ? "ltr" : "rtl"}
              placeholder={placeholder}
              inputSize="dashboard"
              radius="sm"
              disabled={disabled}
            />
          </FormControl>
          <div className="min-h-5">
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}

export default function RegionInfo({ form, disabled }: RegionInfoProps) {
  const t = useTranslations("Regions");
  const shared = { form, disabled };

  // A country code fills the names the admin left empty (US → United States / الولايات المتحدة)
  function fillNames() {
    const code = form.getValues("code").trim().toUpperCase();
    for (const [field, language] of [
      ["nameEn", "en"],
      ["nameAr", "ar"],
    ] as const) {
      const name = countryName(code, language);
      if (name && !form.getValues(field).trim()) {
        form.setValue(field, name, { shouldValidate: true, shouldDirty: true });
      }
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      {/* Main column: code and names */}
      <SectionCard title={t("region_info")} className="lg:col-span-2">
        <div className="space-y-1">
          {/* The code comes first: a country code fills both names */}
          <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,2fr)]">
            <RegionTextField
              {...shared}
              name="code"
              label={t("code")}
              placeholder="US"
              ltr
              onBlur={fillNames}
            />
            <RegionTextField
              {...shared}
              name="nameEn"
              label={t("name_en")}
              placeholder="United States"
              ltr
            />
            <RegionTextField
              {...shared}
              name="nameAr"
              label={t("name_ar")}
              placeholder="الولايات المتحدة"
            />
          </div>
          <p className="text-xs leading-5 text-weaker">{t("code_hint")}</p>
        </div>
      </SectionCard>

      {/* Side column: whether products can use it */}
      <SectionCard title={t("visibility")}>
        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between gap-4 rounded-xl border border-border-default p-3">
              <div className="space-y-0.5">
                <FormLabel className="text-sm font-semibold text-strong">
                  {t("status")}
                </FormLabel>
                <FormDescription className="text-xs leading-5 text-weaker">
                  {t("status_hint")}
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={disabled}
                />
              </FormControl>
            </FormItem>
          )}
        />
      </SectionCard>
    </div>
  );
}
