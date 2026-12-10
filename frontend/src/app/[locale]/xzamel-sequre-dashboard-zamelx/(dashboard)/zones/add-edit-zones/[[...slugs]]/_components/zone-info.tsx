"use client";

import { useTranslations } from "next-intl";
import type { Control, FieldPath } from "react-hook-form";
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
import type { ZoneFields } from "@/lib/schemas/zone.schema";

type ZoneInfoProps = {
  control: Control<ZoneFields>;
  disabled?: boolean;
};

type TextFieldName = Exclude<FieldPath<ZoneFields>, "isActive">;

/** A short code first, then the English and Arabic names: one row of the form */
const ROW =
  "grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,2fr)]";

/** One text input of the zone form. Codes are typed left to right in both languages. */
function ZoneTextField({
  control,
  disabled,
  name,
  label,
  placeholder,
  ltr,
}: ZoneInfoProps & {
  name: TextFieldName;
  label: string;
  placeholder: string;
  ltr?: boolean;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="w-full">
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              {...field}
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

export default function ZoneInfo({ control, disabled }: ZoneInfoProps) {
  const t = useTranslations("Zones");
  const shared = { control, disabled };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      {/* Main column: the country and its currency */}
      <div className="space-y-6 lg:col-span-2">
        <SectionCard title={t("zone_info")}>
          <div className="space-y-1">
            <div className={ROW}>
              <ZoneTextField
                {...shared}
                name="code"
                label={t("code")}
                placeholder="EG"
                ltr
              />
              <ZoneTextField
                {...shared}
                name="nameEn"
                label={t("name_en")}
                placeholder="Egypt"
                ltr
              />
              <ZoneTextField
                {...shared}
                name="nameAr"
                label={t("name_ar")}
                placeholder="مصر"
              />
            </div>
            <div className={ROW}>
              <ZoneTextField
                {...shared}
                name="dialCode"
                label={t("dial_code")}
                placeholder="+20"
                ltr
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard title={t("currency")}>
          <div className={ROW}>
            <ZoneTextField
              {...shared}
              name="currencyCode"
              label={t("currency_code")}
              placeholder="EGP"
              ltr
            />
            <ZoneTextField
              {...shared}
              name="currencyEn"
              label={t("currency_en")}
              placeholder="Egyptian Pound"
              ltr
            />
            <ZoneTextField
              {...shared}
              name="currencyAr"
              label={t("currency_ar")}
              placeholder="جنيه مصري"
            />
          </div>
        </SectionCard>
      </div>

      {/* Side column: whether the apps show it */}
      <SectionCard title={t("visibility")}>
        <FormField
          control={control}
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
