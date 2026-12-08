"use client";

import { ArrowRightLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { type UseFormReturn, useWatch } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { STORE_HOST } from "@/config/store";
import {
  type CategoryFields,
  SEO_DESCRIPTION_LIMIT,
  SEO_TITLE_LIMIT,
} from "@/lib/schemas/category.schema";
import { cn } from "@/lib/utils/cn";

type Form = UseFormReturn<CategoryFields>;
type Language = "en" | "ar";

type SeoField =
  | "metaTitleEn"
  | "metaTitleAr"
  | "metaDescriptionEn"
  | "metaDescriptionAr"
  | "imageAltEn"
  | "imageAltAr";

/** Search results cut long text: shorten to what fits, like Google does */
const cut = (text: string, limit: number) =>
  text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;

/** A text field with a "used / recommended" counter that turns orange past the limit */
function SeoTextField({
  form,
  name,
  label,
  placeholder,
  limit,
  multiline,
  ltr,
  disabled,
}: {
  form: Form;
  name: SeoField;
  label: string;
  placeholder?: string;
  limit?: number;
  multiline?: boolean;
  ltr?: boolean;
  disabled?: boolean;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => {
        const length = field.value.trim().length;
        return (
          <FormItem className="w-full">
            <div className="flex items-center justify-between gap-2">
              <FormLabel>{label}</FormLabel>
              {limit && (
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    length > limit
                      ? "font-semibold text-warning"
                      : "text-weaker",
                  )}
                  dir="ltr"
                >
                  {length} / {limit}
                </span>
              )}
            </div>
            <FormControl>
              {multiline ? (
                <Textarea
                  {...field}
                  dir={ltr ? "ltr" : "rtl"}
                  placeholder={placeholder}
                  textareaSize="dashboard"
                  className="min-h-28 resize-none"
                  disabled={disabled}
                />
              ) : (
                <Input
                  {...field}
                  dir={ltr ? "ltr" : "rtl"}
                  placeholder={placeholder}
                  inputSize="dashboard"
                  radius="sm"
                  disabled={disabled}
                />
              )}
            </FormControl>
            <div className="min-h-5">
              <FormMessage />
            </div>
          </FormItem>
        );
      }}
    />
  );
}

/** How the category could look in Google, in one language. Empty SEO fields fall back to the name and description. */
function SearchPreview({ form, language }: { form: Form; language: Language }) {
  const values = useWatch({ control: form.control });
  const en = language === "en";

  const title =
    (en ? values.metaTitleEn : values.metaTitleAr)?.trim() ||
    (en ? values.nameEn : values.nameAr)?.trim() ||
    "";
  const description =
    (en ? values.metaDescriptionEn : values.metaDescriptionAr)?.trim() ||
    (en ? values.descriptionEn : values.descriptionAr)?.trim() ||
    "";
  const path = `${STORE_HOST}${en ? "" : "/ar"} › categories › ${values.slug || "…"}`;

  return (
    <div
      dir={en ? "ltr" : "rtl"}
      className="w-full rounded-sm border border-border-default bg-surface-neutral p-4 text-start"
    >
      <p
        dir="ltr"
        className={cn("truncate text-xs text-weaker", !en && "text-end")}
      >
        {path}
      </p>
      <p className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-brand-primary">
        {title ? cut(title, SEO_TITLE_LIMIT) : "—"}
      </p>
      <p className="mt-1 line-clamp-3 text-sm text-weak">
        {description ? cut(description, SEO_DESCRIPTION_LIMIT) : "—"}
      </p>
    </div>
  );
}

export default function CategorySeo({
  form,
  oldSlugs,
  disabled,
}: {
  form: Form;
  oldSlugs: string[];
  disabled?: boolean;
}) {
  const t = useTranslations("Categories");
  const [previewLanguage, setPreviewLanguage] = useState<Language>("en");
  const shared = { form, disabled };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      {/* Main column: the text search engines read */}
      <div className="space-y-6 lg:col-span-2">
        {/* Meta title and description */}
        <SectionCard title={t("meta")}>
          <div className="space-y-2">
            <div className="flex flex-col items-start gap-4 sm:flex-row">
              <SeoTextField
                {...shared}
                name="metaTitleEn"
                label={t("meta_title_en")}
                placeholder={t("meta_title_placeholder")}
                limit={SEO_TITLE_LIMIT}
                ltr
              />
              <SeoTextField
                {...shared}
                name="metaTitleAr"
                label={t("meta_title_ar")}
                placeholder={t("meta_title_placeholder")}
                limit={SEO_TITLE_LIMIT}
              />
            </div>
            <div className="flex flex-col items-start gap-4 sm:flex-row">
              <SeoTextField
                {...shared}
                name="metaDescriptionEn"
                label={t("meta_description_en")}
                placeholder={t("meta_description_placeholder")}
                limit={SEO_DESCRIPTION_LIMIT}
                multiline
                ltr
              />
              <SeoTextField
                {...shared}
                name="metaDescriptionAr"
                label={t("meta_description_ar")}
                placeholder={t("meta_description_placeholder")}
                limit={SEO_DESCRIPTION_LIMIT}
                multiline
              />
            </div>
          </div>
        </SectionCard>

        {/* Image alt text */}
        <SectionCard title={t("image_alt")}>
          <div className="space-y-2">
            <div className="flex flex-col items-start gap-4 sm:flex-row">
              <SeoTextField
                {...shared}
                name="imageAltEn"
                label={t("image_alt_en")}
                placeholder={t("image_alt_placeholder")}
                ltr
              />
              <SeoTextField
                {...shared}
                name="imageAltAr"
                label={t("image_alt_ar")}
                placeholder={t("image_alt_placeholder")}
              />
            </div>
            <p className="text-xs leading-5 text-weaker">
              {t("image_alt_hint")}
            </p>
          </div>
        </SectionCard>
      </div>

      {/* Side column: how it looks in search, and old links */}
      <div className="space-y-6">
        {/* Search preview */}
        <SectionCard
          title={
            <span className="flex items-center justify-between gap-2">
              {t("search_preview")}
              <button
                type="button"
                onClick={() =>
                  setPreviewLanguage((l) => (l === "en" ? "ar" : "en"))
                }
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-surface-raised px-2.5 py-1 text-xs font-semibold text-strong transition-colors hover:bg-brand-secondary-strong hover:text-on-cta"
              >
                <ArrowRightLeft className="size-3.5" />
                {previewLanguage === "en"
                  ? t("preview_in_ar")
                  : t("preview_in_en")}
              </button>
            </span>
          }
        >
          <div className="space-y-2">
            <SearchPreview form={form} language={previewLanguage} />
            <p className="text-xs leading-5 text-weaker">
              {t("search_preview_hint")}
            </p>
          </div>
        </SectionCard>

        {/* Old links that redirect here */}
        {oldSlugs.length > 0 && (
          <SectionCard title={t("old_links")}>
            <div className="space-y-2">
              <p className="text-xs leading-5 text-weaker">
                {t("old_links_hint")}
              </p>
              <ul className="flex flex-wrap gap-2" dir="ltr">
                {oldSlugs.map((slug) => (
                  <li
                    key={slug}
                    className="rounded-sm bg-surface-neutral px-2 py-1 text-xs text-weak"
                  >
                    /categories/{slug}
                  </li>
                ))}
              </ul>
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}
