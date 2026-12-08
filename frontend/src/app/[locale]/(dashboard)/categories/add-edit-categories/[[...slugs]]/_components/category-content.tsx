"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useRef } from "react";
import { type FieldPath, type UseFormReturn, useWatch } from "react-hook-form";
import { ImageUploader } from "@/components/shared/form/image-uploader";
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
import { Textarea } from "@/components/ui/textarea";
import { STORE_HOST } from "@/config/store";
import { type CategoryFields, slugify } from "@/lib/schemas/category.schema";
import { cn } from "@/lib/utils/cn";
import { uploadCategoryImage } from "../../../_hooks/use-category";

type Form = UseFormReturn<CategoryFields>;

type TextFieldName = "nameEn" | "nameAr" | "descriptionEn" | "descriptionAr";

/** Short help under a field, in the dashboard's muted text */
function Hint({ children }: { children: ReactNode }) {
  return (
    <FormDescription className="text-xs leading-5 text-weaker">
      {children}
    </FormDescription>
  );
}

function Message() {
  return (
    <div className="min-h-5">
      <FormMessage />
    </div>
  );
}

/** A name or description field. English is typed left to right, Arabic right to left. */
function TextField({
  form,
  name,
  label,
  placeholder,
  english,
  multiline,
  disabled,
  onValueChange,
}: {
  form: Form;
  name: TextFieldName;
  label: string;
  placeholder?: string;
  english?: boolean;
  multiline?: boolean;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="w-full sm:w-1/2">
          <FormLabel>{label}</FormLabel>
          <FormControl>
            {multiline ? (
              <Textarea
                {...field}
                dir={english ? "ltr" : "rtl"}
                placeholder={placeholder}
                textareaSize="dashboard"
                className="min-h-32 resize-none"
                disabled={disabled}
              />
            ) : (
              <Input
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  onValueChange?.(e.target.value);
                }}
                dir={english ? "ltr" : "rtl"}
                placeholder={placeholder}
                inputSize="dashboard"
                radius="sm"
                disabled={disabled}
              />
            )}
          </FormControl>
          <Message />
        </FormItem>
      )}
    />
  );
}

/** A yes/no setting: a switch beside its label and hint */
function SwitchField({
  form,
  name,
  label,
  description,
  disabled,
}: {
  form: Form;
  name: Extract<FieldPath<CategoryFields>, "isActive" | "showOnHome">;
  label: string;
  description: string;
  disabled?: boolean;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex items-center justify-between gap-4 rounded-xl border border-border-default p-3">
          <div className="space-y-0.5">
            <FormLabel className="text-sm font-semibold text-strong">
              {label}
            </FormLabel>
            <Hint>{description}</Hint>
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
  );
}

export default function CategoryContent({
  form,
  isNew,
  disabled,
}: {
  form: Form;
  isNew: boolean;
  disabled?: boolean;
}) {
  const t = useTranslations("Categories");
  const nameEn = useWatch({ control: form.control, name: "nameEn" });

  // On a new category the link follows the English name until the admin edits the link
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
      {/* Main column: what the category is */}
      <div className="space-y-6 lg:col-span-2">
        {/* Names and descriptions */}
        <SectionCard title={t("basic_info")}>
          <div className="space-y-2">
            <div className="flex flex-col items-start gap-4 sm:flex-row">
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
            </div>
            <div className="flex flex-col items-start gap-4 sm:flex-row">
              <TextField
                form={form}
                name="descriptionEn"
                label={t("description_en")}
                english
                multiline
                disabled={disabled}
              />
              <TextField
                form={form}
                name="descriptionAr"
                label={t("description_ar")}
                multiline
                disabled={disabled}
              />
            </div>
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
                    {STORE_HOST}/categories/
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

      {/* Side column: the picture and where the category shows */}
      <div className="space-y-6">
        <SectionCard title={t("image")}>
          <FormField
            control={form.control}
            name="image"
            render={({ field, fieldState }) => (
              <FormItem className="w-full">
                <FormLabel className="sr-only">{t("image")}</FormLabel>
                <ImageUploader
                  value={field.value}
                  onChange={field.onChange}
                  upload={uploadCategoryImage}
                  alt={nameEn}
                  required
                  invalid={Boolean(fieldState.error)}
                  disabled={disabled}
                />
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
      </div>
    </div>
  );
}
