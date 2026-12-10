"use client";

import { Check, Gift, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";
import { useWatch } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STORE_HOST } from "@/config/store";
import {
  CONTENT_LIMIT,
  PRODUCT_KINDS,
  slugify,
} from "@/lib/schemas/product.schema";
import { cn } from "@/lib/utils/cn";
import {
  FieldPair,
  Hint,
  Message,
  type ProductForm,
  SwitchField,
  TextField,
} from "./form-parts";
import ProductReadiness, { type ReadinessTab } from "./product-readiness";

const KIND_ICON = { TOPUP: Zap, GIFT_CARD: Gift } as const;

export default function ProductContent({
  form,
  categories,
  isNew,
  packages,
  onOpenTab,
  disabled,
}: {
  form: ProductForm;
  categories: CategoryListItem[];
  isNew: boolean;
  /** The saved regions and packages, for the readiness checks */
  packages?: ProductPackagesTree;
  onOpenTab: (tab: ReadinessTab) => void;
  disabled?: boolean;
}) {
  const t = useTranslations("Products");
  const locale = useLocale();
  const nameEn = useWatch({ control: form.control, name: "nameEn" });

  // On a new product the link follows the English name until the admin edits the link
  const slugEdited = useRef(!isNew);
  function followName(value: string) {
    if (!slugEdited.current) {
      form.setValue("slug", slugify(value), {
        shouldValidate: form.formState.isSubmitted,
      });
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      {/* Main column: what the product is */}
      <div className="space-y-6 lg:col-span-2">
        {/* Top-up or gift card */}
        <SectionCard title={t("kind")}>
          <FormField
            control={form.control}
            name="kind"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel className="sr-only">{t("kind")}</FormLabel>
                <div
                  role="radiogroup"
                  aria-label={t("kind")}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {PRODUCT_KINDS.map((kind) => {
                    const Icon = KIND_ICON[kind];
                    const selected = field.value === kind;
                    return (
                      <button
                        key={kind}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={disabled}
                        onClick={() => field.onChange(kind)}
                        className={cn(
                          "relative flex items-start gap-3 rounded-xl border-2 p-4 text-start transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-primary disabled:cursor-not-allowed",
                          selected
                            ? "border-brand-primary bg-brand-primary-weakest"
                            : "border-border-default hover:border-border-weaker disabled:opacity-60",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-lg",
                            selected
                              ? "bg-brand-primary text-white"
                              : "bg-surface-neutral text-weak",
                          )}
                        >
                          <Icon className="size-5" />
                        </span>
                        <span className="space-y-1">
                          <span className="block text-sm font-semibold text-strong">
                            {t(`kinds.${kind}`)}
                          </span>
                          <span className="block text-xs leading-5 text-weaker">
                            {t(`kind_hints.${kind}`)}
                          </span>
                        </span>
                        {selected && (
                          <Check className="absolute end-3 top-3 size-4 text-brand-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <Hint>{t("kind_hint")}</Hint>
              </FormItem>
            )}
          />
        </SectionCard>

        {/* Names and short descriptions */}
        <SectionCard title={t("basic_info")}>
          <div className="space-y-2">
            <FieldPair>
              <TextField
                form={form}
                name="nameEn"
                label={t("name_en")}
                placeholder="PUBG Mobile"
                english
                disabled={disabled}
                onValueChange={followName}
              />
              <TextField
                form={form}
                name="nameAr"
                label={t("name_ar")}
                placeholder="ببجي موبايل"
                disabled={disabled}
              />
            </FieldPair>
            <FieldPair>
              <TextField
                form={form}
                name="descriptionEn"
                label={t("description_en")}
                placeholder={t("description_placeholder_en")}
                english
                multiline
                disabled={disabled}
              />
              <TextField
                form={form}
                name="descriptionAr"
                label={t("description_ar")}
                placeholder={t("description_placeholder_ar")}
                multiline
                disabled={disabled}
              />
            </FieldPair>
          </div>
        </SectionCard>

        {/* The longer text on the product page */}
        <SectionCard title={t("content")}>
          <div className="space-y-2">
            <p className="text-xs leading-5 text-weaker">{t("content_hint")}</p>
            <FieldPair>
              <TextField
                form={form}
                name="contentEn"
                label={t("content_en")}
                english
                multiline
                rows="min-h-48"
                limit={CONTENT_LIMIT}
                disabled={disabled}
              />
              <TextField
                form={form}
                name="contentAr"
                label={t("content_ar")}
                multiline
                rows="min-h-48"
                limit={CONTENT_LIMIT}
                disabled={disabled}
              />
            </FieldPair>
          </div>
        </SectionCard>

        {/* Store link: a URL, so always left to right */}
        <SectionCard title={t("slug")}>
          <FormField
            control={form.control}
            name="slug"
            render={({ field, fieldState }) => (
              <FormItem className="w-full">
                <FormLabel className="sr-only">{t("slug")}</FormLabel>
                <div
                  dir="ltr"
                  className={cn(
                    "flex h-10 w-full items-stretch overflow-hidden rounded-sm border border-border-default bg-surface-neutral text-sm transition-all focus-within:ring-1 focus-within:ring-brand-primary",
                    fieldState.error && "border-[#FCA5A5] dark:border-error",
                    disabled && "opacity-50",
                  )}
                >
                  <span className="flex shrink-0 items-center border-e border-border-default bg-surface-raised px-3 text-weaker">
                    {STORE_HOST}/products/
                  </span>
                  <FormControl>
                    <input
                      {...field}
                      onChange={(e) => {
                        slugEdited.current = true;
                        field.onChange(e.target.value.toLowerCase());
                      }}
                      placeholder={slugify(nameEn) || "pubg-mobile"}
                      disabled={disabled}
                      className="w-full min-w-0 bg-transparent px-3 text-strong outline-none placeholder:text-weakest disabled:cursor-not-allowed"
                    />
                  </FormControl>
                </div>
                <Hint>{t("slug_hint")}</Hint>
                <Message />
              </FormItem>
            )}
          />
        </SectionCard>
      </div>

      {/* Side column: where the product lives and shows */}
      <div className="space-y-6">
        <SectionCard title={t("category")}>
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel className="sr-only">{t("category")}</FormLabel>
                <Select
                  value={field.value || undefined}
                  onValueChange={field.onChange}
                  disabled={disabled}
                >
                  <FormControl>
                    <SelectTrigger size="dashboard" className="w-full">
                      <SelectValue placeholder={t("choose_category")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {locale === "ar" ? c.nameAr : c.nameEn}
                        {!c.isActive && (
                          <span className="text-xs text-weaker">
                            ({t("inactive")})
                          </span>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Hint>
                  {categories.length ? t("category_hint") : t("no_categories")}
                </Hint>
                <Message />
              </FormItem>
            )}
          />
        </SectionCard>

        <SectionCard title={t("visibility")}>
          <div className="space-y-3">
            <SwitchField
              form={form}
              name="isActive"
              label={t("status")}
              description={t("active_hint")}
              disabled={disabled}
            />
            <SwitchField
              form={form}
              name="showOnHome"
              label={t("on_home")}
              description={t("on_home_hint")}
              disabled={disabled}
            />
          </div>
        </SectionCard>

        <ProductReadiness
          form={form}
          packages={packages}
          onOpenTab={onOpenTab}
        />

        {/* Phase two: regions and packages come after the product is saved */}
        {isNew && (
          <div className="rounded-2xl border border-dashed border-border-weaker p-4">
            <p className="text-sm font-semibold text-strong">
              {t("packages_next_title")}
            </p>
            <p className="mt-1 text-xs leading-5 text-weaker">
              {t("packages_next_hint")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
