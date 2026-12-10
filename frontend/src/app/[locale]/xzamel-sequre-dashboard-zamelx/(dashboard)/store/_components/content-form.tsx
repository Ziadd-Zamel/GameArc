"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { type Control, type FieldPath, useForm } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { type StoreContentFields, useStoreContentSchema } from "@/lib/schemas/store-content.schema";
import { useUpdateStoreContent } from "../_hooks/use-store-content";

type Name = FieldPath<StoreContentFields>;

function Field({
  control,
  name,
  label,
  hint,
  ltr,
  rows,
  maxLength,
}: {
  control: Control<StoreContentFields>;
  name: Name;
  label: string;
  hint?: string;
  ltr?: boolean;
  rows?: number;
  maxLength: number;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            {rows ? (
              <Textarea
                {...field}
                dir={ltr ? "ltr" : "rtl"}
                textareaSize="dashboard"
                style={{ minHeight: `${rows * 1.5}rem` }}
                maxLength={maxLength}
              />
            ) : (
              <Input {...field} dir={ltr ? "ltr" : "rtl"} inputSize="dashboard" radius="sm" maxLength={maxLength} />
            )}
          </FormControl>
          {hint ? <FormDescription>{hint}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

const PAGES = [
  ["about", "aboutAr", "aboutEn", 20_000],
  ["terms", "termsAr", "termsEn", 50_000],
  ["privacy", "privacyAr", "privacyEn", 50_000],
  ["refund", "refundPolicyAr", "refundPolicyEn", 50_000],
] as const;

/** The announcement bar above the store header, and the store's text pages */
export default function ContentForm({ settings }: { settings: StoreSettings }) {
  const t = useTranslations("StoreContent");
  const { isPending, save } = useUpdateStoreContent();
  const form = useForm<StoreContentFields>({
    resolver: zodResolver(useStoreContentSchema()),
    defaultValues: {
      announcementEn: settings.announcementEn ?? "",
      announcementAr: settings.announcementAr ?? "",
      announcementUrl: settings.announcementUrl ?? "",
      aboutEn: settings.aboutEn ?? "",
      aboutAr: settings.aboutAr ?? "",
      termsEn: settings.termsEn ?? "",
      termsAr: settings.termsAr ?? "",
      privacyEn: settings.privacyEn ?? "",
      privacyAr: settings.privacyAr ?? "",
      refundPolicyEn: settings.refundPolicyEn ?? "",
      refundPolicyAr: settings.refundPolicyAr ?? "",
    },
  });
  const control = form.control;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => save(values, { onSuccess: () => form.reset(values) }))}
        className="space-y-6"
      >
        <SectionCard title={t("announcement")}>
          <p className="mb-4 text-sm text-weaker">{t("announcement_hint")}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field control={control} name="announcementAr" label={t("text_ar")} maxLength={200} />
            <Field control={control} name="announcementEn" label={t("text_en")} maxLength={200} ltr />
          </div>
          <div className="mt-4">
            <Field
              control={control}
              name="announcementUrl"
              label={t("link")}
              hint={t("link_hint")}
              maxLength={255}
              ltr
            />
          </div>
        </SectionCard>

        <SectionCard title={t("pages")}>
          <p className="mb-4 text-sm text-weaker">{t("pages_hint")}</p>
          <Tabs defaultValue="about">
            <TabsList className="mb-4 flex-wrap">
              {PAGES.map(([key]) => (
                <TabsTrigger key={key} value={key}>
                  {t(`page.${key}`)}
                </TabsTrigger>
              ))}
            </TabsList>
            {PAGES.map(([key, ar, en, max]) => (
              <TabsContent key={key} value={key} className="grid gap-4 lg:grid-cols-2">
                <Field control={control} name={ar} label={t("text_ar")} rows={14} maxLength={max} />
                <Field control={control} name={en} label={t("text_en")} rows={14} maxLength={max} ltr />
              </TabsContent>
            ))}
          </Tabs>
        </SectionCard>

        <div className="flex justify-end">
          <Button type="submit" size="lg" className="rounded-lg" disabled={isPending || !form.formState.isDirty}>
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {t("save")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
