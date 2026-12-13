"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { type Control, type FieldPath, useForm } from "react-hook-form";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  type StorePageFields,
  useStorePageSchema,
} from "@/lib/schemas/store-page.schema";
import { useSaveStorePage } from "../_hooks/use-store-page";
import PageHtmlEditor from "./page-html-editor";
import PageHtmlPreview from "./page-html-preview";

const LANGS = ["ar", "en"] as const;

const toFields = (page: StorePage): StorePageFields => ({
  contentEn: page.contentEn ?? "",
  contentAr: page.contentAr ?? "",
  metaTitleEn: page.metaTitleEn ?? "",
  metaTitleAr: page.metaTitleAr ?? "",
  metaDescriptionEn: page.metaDescriptionEn ?? "",
  metaDescriptionAr: page.metaDescriptionAr ?? "",
});

/** A search-engine text, with how many letters search results show */
function SeoField({
  control,
  name,
  label,
  hint,
  ltr,
  max,
  long,
}: {
  control: Control<StorePageFields>;
  name: FieldPath<StorePageFields>;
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

/** Shows the page as saved; Edit opens the editors (Arabic, English) and the search-engine texts */
export default function StorePageForm({ page }: { page: StorePage }) {
  // Translation
  const t = useTranslations("StorePages");
  const format = useFormatter();

  // Mode
  const [editing, setEditing] = useState(false);

  // Save hook
  const { isPending, saveStorePage } = useSaveStorePage();

  // Schema and form
  const form = useForm<StorePageFields>({
    resolver: zodResolver(useStorePageSchema()),
    defaultValues: toFields(page),
  });
  const control = form.control;

  // Submit
  const onSubmit = (values: StorePageFields) =>
    saveStorePage(
      { key: page.key, ...values },
      { onSuccess: () => setEditing(false) },
    );

  const cancel = () => {
    form.reset(toFields(page));
    setEditing(false);
  };

  const shown = Boolean(page.contentEn || page.contentAr);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <PageHeader
          title={t(`page.${page.key}`)}
          description={
            (shown ? t("shown") : t("hidden")) +
            (page.updatedAt
              ? ` · ${t("updated", { date: format.dateTime(new Date(page.updatedAt), { dateStyle: "medium", timeStyle: "short" }) })}`
              : "")
          }
          action={
            editing ? (
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="rounded-lg"
                  onClick={cancel}
                  disabled={isPending}
                >
                  {t("cancel")}
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  className="rounded-lg"
                  disabled={isPending}
                >
                  {isPending && <Loader2 className="size-4 animate-spin" />}
                  {t("save")}
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                size="lg"
                className="rounded-lg"
                onClick={() => setEditing(true)}
              >
                <Pencil className="size-4" />
                {t("edit")}
              </Button>
            )
          }
        />

        <SectionCard>
          <Tabs defaultValue="ar" variant="line">
            <TabsList className="mb-4">
              <TabsTrigger value="ar">{t("arabic")}</TabsTrigger>
              <TabsTrigger value="en">{t("english")}</TabsTrigger>
              <TabsTrigger value="seo">{t("seo")}</TabsTrigger>
            </TabsList>

            {LANGS.map((lang) => {
              const name = lang === "ar" ? "contentAr" : "contentEn";
              return (
                // forceMount keeps both editors' unsaved text while switching tabs
                <TabsContent
                  key={lang}
                  value={lang}
                  forceMount
                  className="data-[state=inactive]:hidden"
                >
                  {editing ? (
                    <FormField
                      control={control}
                      name={name}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <PageHtmlEditor
                              value={field.value}
                              onChange={field.onChange}
                              lang={lang}
                            />
                          </FormControl>
                          <FormDescription>{t("editor_hint")}</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <PageHtmlPreview html={page[name]} lang={lang} />
                  )}
                </TabsContent>
              );
            })}

            <TabsContent value="seo" className="space-y-4">
              <p className="text-sm text-weaker">{t("seo_hint")}</p>
              <fieldset
                disabled={!editing}
                className="grid gap-4 lg:grid-cols-2"
              >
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
              </fieldset>
            </TabsContent>
          </Tabs>
        </SectionCard>
      </form>
    </Form>
  );
}
