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
import { Textarea } from "@/components/ui/textarea";
import { type SeoFields, useSeoSchema } from "@/lib/schemas/seo.schema";

function SeoField({
  control,
  name,
  label,
  hint,
  ltr,
  max,
  long,
}: {
  control: Control<SeoFields>;
  name: FieldPath<SeoFields>;
  label: string;
  hint: string;
  ltr?: boolean;
  max: number;
  long?: boolean;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            {long ? (
              <Textarea
                {...field}
                dir={ltr ? "ltr" : "rtl"}
                textareaSize="dashboard"
                rows={3}
                maxLength={max}
              />
            ) : (
              <Input
                {...field}
                dir={ltr ? "ltr" : "rtl"}
                inputSize="dashboard"
                radius="sm"
                maxLength={max}
              />
            )}
          </FormControl>
          <FormDescription>
            {hint} · {field.value.length}
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** A page's search-engine title and description, as Google and shared links show them */
export default function SeoForm({
  initial,
  isPending,
  onSave,
}: {
  initial: SeoFields;
  isPending: boolean;
  /** Call `done` once saved, so the form takes the new values as its starting point */
  onSave: (values: SeoFields, done: () => void) => void;
}) {
  // Translation
  const t = useTranslations("SeoForm");

  // Schema and form
  const form = useForm<SeoFields>({
    resolver: zodResolver(useSeoSchema()),
    defaultValues: initial,
  });
  const control = form.control;

  // Submit
  const onSubmit = (values: SeoFields) =>
    onSave(values, () => form.reset(values));

  return (
    <SectionCard title={t("title")}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <p className="text-sm text-weaker">{t("hint")}</p>
          <div className="grid gap-4 lg:grid-cols-2">
            <SeoField
              control={control}
              name="metaTitleAr"
              label={t("meta_title_ar")}
              hint={t("meta_title_hint")}
              max={255}
            />
            <SeoField
              control={control}
              name="metaTitleEn"
              label={t("meta_title_en")}
              hint={t("meta_title_hint")}
              max={255}
              ltr
            />
            <SeoField
              control={control}
              name="metaDescriptionAr"
              label={t("meta_description_ar")}
              hint={t("meta_description_hint")}
              max={500}
              long
            />
            <SeoField
              control={control}
              name="metaDescriptionEn"
              label={t("meta_description_en")}
              hint={t("meta_description_hint")}
              max={500}
              long
              ltr
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              className="rounded-lg"
              disabled={isPending || !form.formState.isDirty}
            >
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {t("save")}
            </Button>
          </div>
        </form>
      </Form>
    </SectionCard>
  );
}
