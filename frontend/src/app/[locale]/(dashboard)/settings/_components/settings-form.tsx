"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FlaskConical, Loader2, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { type Control, type FieldPath, useForm, useWatch } from "react-hook-form";
import PageHeader from "@/components/shared/page-header";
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
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { type SettingsFields, useSettingsSchema } from "@/lib/schemas/settings.schema";
import { useUpdateSettings } from "../_hooks/use-settings";

type Name = FieldPath<SettingsFields>;
type BoolName = {
  [K in Name]: SettingsFields[K] extends boolean ? K : never;
}[Name];
type TextName = Exclude<Name, BoolName>;

function TextField({
  control,
  name,
  label,
  placeholder,
  hint,
  ltr,
  suffix,
}: {
  control: Control<SettingsFields>;
  name: TextName;
  label: string;
  placeholder?: string;
  hint?: string;
  ltr?: boolean;
  suffix?: string;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="w-full">
          <FormLabel>{label}</FormLabel>
          <FormControl>
            {/* The suffix follows the field's own direction, so it never sits on top of the number */}
            <div className="relative" dir={ltr ? "ltr" : undefined}>
              <Input
                {...field}
                dir={ltr ? "ltr" : undefined}
                inputMode={suffix ? "decimal" : undefined}
                placeholder={placeholder}
                inputSize="dashboard"
                radius="sm"
                className={suffix ? "pe-10" : undefined}
              />
              {suffix ? (
                <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm text-weaker">
                  {suffix}
                </span>
              ) : null}
            </div>
          </FormControl>
          {hint ? <FormDescription>{hint}</FormDescription> : null}
          <div className="min-h-5">
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}

function SwitchField({
  control,
  name,
  label,
  hint,
}: {
  control: Control<SettingsFields>;
  name: BoolName;
  label: string;
  hint?: string;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex items-start justify-between gap-4 rounded-xl bg-surface-neutral p-3">
          <div className="space-y-1">
            <FormLabel className="text-strong">{label}</FormLabel>
            {hint ? <FormDescription>{hint}</FormDescription> : null}
          </div>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  );
}

export default function SettingsForm({ settings }: { settings: StoreSettings }) {
  const t = useTranslations("Settings");
  const { isPending, updateSettings } = useUpdateSettings();

  const schema = useSettingsSchema();
  const form = useForm<SettingsFields>({
    resolver: zodResolver(schema),
    defaultValues: {
      storeNameEn: settings.storeNameEn,
      storeNameAr: settings.storeNameAr,
      supportEmail: settings.supportEmail ?? "",
      supportPhone: settings.supportPhone ?? "",
      whatsapp: settings.whatsapp ?? "",
      facebookUrl: settings.facebookUrl ?? "",
      instagramUrl: settings.instagramUrl ?? "",
      tiktokUrl: settings.tiktokUrl ?? "",
      xUrl: settings.xUrl ?? "",
      youtubeUrl: settings.youtubeUrl ?? "",
      telegramUrl: settings.telegramUrl ?? "",
      discordUrl: settings.discordUrl ?? "",
      ordersEnabled: settings.ordersEnabled,
      autoFulfill: settings.autoFulfill,
      tryNextProvider: settings.tryNextProvider,
      maxCostIncreasePct: String(settings.maxCostIncreasePct),
      maxOrderQuantity: String(settings.maxOrderQuantity),
      defaultMarginPct: String(settings.defaultMarginPct),
      testMode: settings.testMode,
      requirePhoneOtp: settings.requirePhoneOtp,
      maintenanceMode: settings.maintenanceMode,
      maintenanceMessageEn: settings.maintenanceMessageEn ?? "",
      maintenanceMessageAr: settings.maintenanceMessageAr ?? "",
    },
  });
  const control = form.control;
  const testMode = useWatch({ control: form.control, name: "testMode" });
  const maintenance = useWatch({ control: form.control, name: "maintenanceMode" });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) =>
          updateSettings(values, { onSuccess: () => form.reset(values) }),
        )}
        className="space-y-6"
      >
        <PageHeader
          title={t("title")}
          description={t("description")}
          action={
            <Button
              type="submit"
              size="lg"
              className="rounded-lg"
              disabled={isPending || !form.formState.isDirty}
            >
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {t("save")}
            </Button>
          }
        />

        {testMode ? (
          <div className="flex items-start gap-3 rounded-2xl border border-warning-strong/40 bg-warning-weakest p-4 text-sm text-warning">
            <FlaskConical className="mt-0.5 size-5 shrink-0" />
            <p>{t("test_mode_on")}</p>
          </div>
        ) : null}

        <div className="grid items-start gap-6 lg:grid-cols-2">
          {/* Store */}
          <SectionCard title={t("store")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField control={control} name="storeNameEn" label={t("store_name_en")} ltr />
              <TextField control={control} name="storeNameAr" label={t("store_name_ar")} />
            </div>
          </SectionCard>

          {/* Orders */}
          <SectionCard title={t("orders")}>
            <div className="space-y-3">
              <SwitchField
                control={control}
                name="ordersEnabled"
                label={t("orders_enabled")}
                hint={t("orders_enabled_hint")}
              />
              <SwitchField
                control={control}
                name="autoFulfill"
                label={t("auto_fulfill")}
                hint={t("auto_fulfill_hint")}
              />
              <SwitchField
                control={control}
                name="tryNextProvider"
                label={t("try_next_provider")}
                hint={t("try_next_provider_hint")}
              />
              <div className="grid gap-4 pt-2 sm:grid-cols-3">
                <TextField
                  control={control}
                  name="maxCostIncreasePct"
                  label={t("max_cost_increase")}
                  hint={t("max_cost_increase_hint")}
                  suffix="%"
                  ltr
                />
                <TextField
                  control={control}
                  name="maxOrderQuantity"
                  label={t("max_quantity")}
                  hint={t("max_quantity_hint")}
                  ltr
                />
                <TextField
                  control={control}
                  name="defaultMarginPct"
                  label={t("default_margin")}
                  hint={t("default_margin_hint")}
                  suffix="%"
                  ltr
                />
              </div>
            </div>
          </SectionCard>

          {/* Support & social */}
          <SectionCard title={t("support")} className="lg:col-span-2">
            <div className="grid gap-x-4 sm:grid-cols-3">
              <TextField
                control={control}
                name="supportEmail"
                label={t("support_email")}
                placeholder="support@gamearc.com"
                ltr
              />
              <TextField
                control={control}
                name="supportPhone"
                label={t("support_phone")}
                placeholder="+201000000000"
                ltr
              />
              <TextField
                control={control}
                name="whatsapp"
                label={t("whatsapp")}
                placeholder="+201000000000"
                ltr
              />
            </div>
            <div className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  ["facebookUrl", "Facebook"],
                  ["instagramUrl", "Instagram"],
                  ["tiktokUrl", "TikTok"],
                  ["xUrl", "X"],
                  ["youtubeUrl", "YouTube"],
                  ["telegramUrl", "Telegram"],
                  ["discordUrl", "Discord"],
                ] as const
              ).map(([name, label]) => (
                <TextField
                  key={name}
                  control={control}
                  name={name}
                  label={label}
                  placeholder="https://"
                  ltr
                />
              ))}
            </div>
          </SectionCard>

          {/* Test mode */}
          <SectionCard title={t("test_mode")}>
            <div className="space-y-3">
              <SwitchField
                control={control}
                name="testMode"
                label={t("test_mode_label")}
                hint={t("test_mode_hint")}
              />
              <p className="text-xs text-weaker">{t("test_mode_providers")}</p>
            </div>
          </SectionCard>

          {/* Sign-up */}
          <SectionCard title={t("signup")}>
            <div className="space-y-3">
              <SwitchField
                control={control}
                name="requirePhoneOtp"
                label={t("require_phone_otp_label")}
                hint={t("require_phone_otp_hint")}
              />
              <p className="text-xs text-weaker">{t("require_phone_otp_note")}</p>
            </div>
          </SectionCard>

          {/* Maintenance */}
          <SectionCard title={t("maintenance")}>
            <div className="space-y-3">
              <SwitchField
                control={control}
                name="maintenanceMode"
                label={t("maintenance_label")}
                hint={t("maintenance_hint")}
              />
              {maintenance ? (
                <div className="flex items-center gap-2 text-sm text-warning">
                  <TriangleAlert className="size-4" />
                  {t("maintenance_on")}
                </div>
              ) : null}
              {(
                [
                  ["maintenanceMessageAr", t("message_ar"), undefined],
                  ["maintenanceMessageEn", t("message_en"), "ltr"],
                ] as const
              ).map(([name, label, dir]) => (
                <FormField
                  key={name}
                  control={control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          dir={dir}
                          textareaSize="dashboard"
                          className="min-h-20"
                          maxLength={500}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
          </SectionCard>
        </div>
      </form>
    </Form>
  );
}
