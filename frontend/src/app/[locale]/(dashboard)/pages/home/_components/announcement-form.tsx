"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { type Control, type FieldPath, useForm } from "react-hook-form";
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
import {
  type StoreContentFields,
  useStoreContentSchema,
} from "@/lib/schemas/store-content.schema";
import { useUpdateStoreContent } from "../_hooks/use-store-content";

type Name = FieldPath<StoreContentFields>;

function Field({
  control,
  name,
  label,
  hint,
  ltr,
  maxLength,
}: {
  control: Control<StoreContentFields>;
  name: Name;
  label: string;
  hint?: string;
  ltr?: boolean;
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
            <Input
              {...field}
              dir={ltr ? "ltr" : "rtl"}
              inputSize="dashboard"
              radius="sm"
              maxLength={maxLength}
            />
          </FormControl>
          {hint ? <FormDescription>{hint}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** The announcement bar above the store header (the text pages have their own editor under Pages) */
export default function AnnouncementForm({
  settings,
}: {
  settings: StoreSettings;
}) {
  const t = useTranslations("StoreContent");
  const { isPending, save } = useUpdateStoreContent();
  const form = useForm<StoreContentFields>({
    resolver: zodResolver(useStoreContentSchema()),
    defaultValues: {
      announcementEn: settings.announcementEn ?? "",
      announcementAr: settings.announcementAr ?? "",
      announcementUrl: settings.announcementUrl ?? "",
    },
  });
  const control = form.control;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) =>
          save(values, { onSuccess: () => form.reset(values) }),
        )}
        className="space-y-6"
      >
        <SectionCard title={t("announcement")}>
          <p className="mb-4 text-sm text-weaker">{t("announcement_hint")}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              control={control}
              name="announcementAr"
              label={t("text_ar")}
              maxLength={200}
            />
            <Field
              control={control}
              name="announcementEn"
              label={t("text_en")}
              maxLength={200}
              ltr
            />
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

        <div className="flex justify-end">
          <Button
            type="submit"
            size="lg"
            className="rounded-lg"
            disabled={isPending || !form.formState.isDirty}
          >
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {t("save")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
