"use client";

import {
  ArrowRightLeft,
  CircleAlert,
  CircleCheck,
  ImageOff,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { type DeepPartial, useWatch } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { STORE_HOST } from "@/config/store";
import {
  type ProductFields,
  SEO_DESCRIPTION_LIMIT,
  SEO_TITLE_LIMIT,
} from "@/lib/schemas/product.schema";
import { cn } from "@/lib/utils/cn";
import { FieldPair, type ProductForm, TextField } from "./form-parts";

type Language = "en" | "ar";
type Values = DeepPartial<ProductFields>;
type Tab = "content" | "images" | "seo";

/** Shorter descriptions leave room Google fills with random page text */
const DESCRIPTION_MIN = 70;
/** Short links are easier to read and share */
const SLUG_MAX = 60;

/** Search results cut long text: shorten to what fits, like Google does */
const cut = (text: string, limit: number) =>
  text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;

/** What the store will really use: the SEO field, or the name / description when it is empty */
function effective(values: Values, language: Language) {
  const en = language === "en";
  return {
    title:
      (en ? values.metaTitleEn : values.metaTitleAr)?.trim() ||
      (en ? values.nameEn : values.nameAr)?.trim() ||
      "",
    description:
      (en ? values.metaDescriptionEn : values.metaDescriptionAr)?.trim() ||
      (en ? values.descriptionEn : values.descriptionAr)?.trim() ||
      "",
  };
}

/** How the product could look in Google */
function SearchPreview({
  values,
  language,
}: {
  values: Values;
  language: Language;
}) {
  const en = language === "en";
  const { title, description } = effective(values, language);
  const path = `${STORE_HOST}${en ? "" : "/ar"} › products › ${values.slug || "…"}`;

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

/** How a shared link looks in WhatsApp, X, Facebook…: the banner if there is one, else the product picture */
function SharePreview({
  values,
  language,
}: {
  values: Values;
  language: Language;
}) {
  const t = useTranslations("Products");
  const en = language === "en";
  const { title, description } = effective(values, language);
  const picture = values.banner?.url ?? values.image?.url;

  return (
    <div
      dir={en ? "ltr" : "rtl"}
      className="w-full overflow-hidden rounded-sm border border-border-default bg-surface-neutral text-start"
    >
      <div className="flex aspect-[1.91/1] w-full items-center justify-center bg-surface-raised">
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element -- our API's upload
          <img
            src={picture}
            alt=""
            className={cn(
              "size-full",
              values.banner ? "object-cover" : "object-contain p-4",
            )}
          />
        ) : (
          <span className="flex flex-col items-center gap-1 text-xs text-weaker">
            <ImageOff className="size-5" />
            {t("share_no_image")}
          </span>
        )}
      </div>
      <div className="space-y-0.5 border-t border-border-default p-3">
        <p
          dir="ltr"
          className={cn("text-xs uppercase text-weaker", !en && "text-end")}
        >
          {STORE_HOST}
        </p>
        <p className="line-clamp-1 text-sm font-semibold text-strong">
          {title || "—"}
        </p>
        <p className="line-clamp-2 text-xs text-weak">{description || "—"}</p>
      </div>
    </div>
  );
}

/** Quick checks of what search engines and link previews will see */
function SeoChecklist({
  values,
  onOpenTab,
}: {
  values: Values;
  onOpenTab: (tab: Tab) => void;
}) {
  const t = useTranslations("Products.checks");
  const both = (test: (language: Language) => boolean) =>
    test("en") && test("ar");

  const slug = values.slug ?? "";
  const checks: { key: string; ok: boolean; tab: Tab }[] = [
    {
      key: "title",
      ok: both((l) => {
        const { title } = effective(values, l);
        return title.length > 0 && title.length <= SEO_TITLE_LIMIT;
      }),
      tab: "seo",
    },
    {
      key: "description",
      ok: both((l) => {
        const { description } = effective(values, l);
        return (
          description.length >= DESCRIPTION_MIN &&
          description.length <= SEO_DESCRIPTION_LIMIT
        );
      }),
      tab: "seo",
    },
    {
      key: "alt",
      ok: Boolean(values.imageAltEn?.trim() && values.imageAltAr?.trim()),
      tab: "seo",
    },
    {
      key: "slug",
      ok: slug.length > 0 && slug.length <= SLUG_MAX,
      tab: "content",
    },
    {
      key: "content",
      ok: Boolean(values.contentEn?.trim() && values.contentAr?.trim()),
      tab: "content",
    },
    { key: "share_image", ok: Boolean(values.banner), tab: "images" },
  ];
  const passed = checks.filter((c) => c.ok).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-neutral">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              passed === checks.length ? "bg-success-strong" : "bg-warning",
            )}
            style={{ width: `${(passed / checks.length) * 100}%` }}
          />
        </div>
        <span
          dir="ltr"
          className="text-xs font-semibold tabular-nums text-strong"
        >
          {passed} / {checks.length}
        </span>
      </div>
      <ul className="space-y-2">
        {checks.map(({ key, ok, tab }) => (
          <li key={key} className="flex items-start gap-2">
            {ok ? (
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
            ) : (
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
            )}
            <div className="min-w-0 flex-1 text-xs leading-5">
              <p
                className={cn(
                  "font-semibold",
                  ok ? "text-weak" : "text-strong",
                )}
              >
                {t(`${key}.label`)}
              </p>
              {!ok && (
                <p className="text-weaker">
                  {t(`${key}.fix`, {
                    title: SEO_TITLE_LIMIT,
                    min: DESCRIPTION_MIN,
                    max: SEO_DESCRIPTION_LIMIT,
                    slug: SLUG_MAX,
                  })}{" "}
                  {tab !== "seo" && (
                    <button
                      type="button"
                      onClick={() => onOpenTab(tab)}
                      className="font-semibold text-brand-primary hover:underline"
                    >
                      {t("open")}
                    </button>
                  )}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ProductSeo({
  form,
  oldSlugs,
  disabled,
  onOpenTab,
}: {
  form: ProductForm;
  oldSlugs: string[];
  disabled?: boolean;
  onOpenTab: (tab: Tab) => void;
}) {
  const t = useTranslations("Products");
  const values = useWatch({ control: form.control });
  const [previewLanguage, setPreviewLanguage] = useState<Language>("en");
  const shared = { form, disabled };

  const languageToggle = (
    <button
      type="button"
      onClick={() => setPreviewLanguage((l) => (l === "en" ? "ar" : "en"))}
      className="flex shrink-0 items-center gap-1.5 rounded-lg bg-surface-raised px-2.5 py-1 text-xs font-semibold text-strong transition-colors hover:bg-brand-secondary-strong hover:text-on-cta"
    >
      <ArrowRightLeft className="size-3.5" />
      {previewLanguage === "en" ? t("preview_in_ar") : t("preview_in_en")}
    </button>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      {/* Main column: the text search engines read */}
      <div className="space-y-6 lg:col-span-2">
        {/* Meta title and description */}
        <SectionCard title={t("meta")}>
          <div className="space-y-2">
            <FieldPair>
              <TextField
                {...shared}
                name="metaTitleEn"
                label={t("meta_title_en")}
                placeholder={t("meta_title_placeholder")}
                limit={SEO_TITLE_LIMIT}
                english
              />
              <TextField
                {...shared}
                name="metaTitleAr"
                label={t("meta_title_ar")}
                placeholder={t("meta_title_placeholder")}
                limit={SEO_TITLE_LIMIT}
              />
            </FieldPair>
            <FieldPair>
              <TextField
                {...shared}
                name="metaDescriptionEn"
                label={t("meta_description_en")}
                placeholder={t("meta_description_placeholder")}
                limit={SEO_DESCRIPTION_LIMIT}
                rows="min-h-28"
                multiline
                english
              />
              <TextField
                {...shared}
                name="metaDescriptionAr"
                label={t("meta_description_ar")}
                placeholder={t("meta_description_placeholder")}
                limit={SEO_DESCRIPTION_LIMIT}
                rows="min-h-28"
                multiline
              />
            </FieldPair>
          </div>
        </SectionCard>

        {/* Image alt text */}
        <SectionCard title={t("image_alt")}>
          <div className="space-y-2">
            <FieldPair>
              <TextField
                {...shared}
                name="imageAltEn"
                label={t("image_alt_en")}
                placeholder={t("image_alt_placeholder")}
                english
              />
              <TextField
                {...shared}
                name="imageAltAr"
                label={t("image_alt_ar")}
                placeholder={t("image_alt_placeholder")}
              />
            </FieldPair>
            <p className="text-xs leading-5 text-weaker">
              {t("image_alt_hint")}
            </p>
          </div>
        </SectionCard>

        {/* Search and share previews */}
        <div className="grid items-start gap-6 md:grid-cols-2">
          <SectionCard
            title={
              <span className="flex items-center justify-between gap-2">
                {t("search_preview")}
                {languageToggle}
              </span>
            }
          >
            <div className="space-y-2">
              <SearchPreview values={values} language={previewLanguage} />
              <p className="text-xs leading-5 text-weaker">
                {t("search_preview_hint")}
              </p>
            </div>
          </SectionCard>

          <SectionCard
            title={
              <span className="flex items-center justify-between gap-2">
                {t("share_preview")}
                {languageToggle}
              </span>
            }
          >
            <div className="space-y-2">
              <SharePreview values={values} language={previewLanguage} />
              <p className="text-xs leading-5 text-weaker">
                {t("share_preview_hint")}
              </p>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Side column: the checklist and old links */}
      <div className="space-y-6">
        <SectionCard title={t("seo_checklist")}>
          <SeoChecklist values={values} onOpenTab={onOpenTab} />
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
                    /products/{slug}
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
