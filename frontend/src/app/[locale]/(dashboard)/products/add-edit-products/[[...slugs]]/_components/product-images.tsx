"use client";

import { useTranslations } from "next-intl";
import { useWatch } from "react-hook-form";
import { ImageUploader } from "@/components/shared/form/image-uploader";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { FormField, FormItem, FormLabel } from "@/components/ui/form";
import { uploadProductImage } from "../../../_hooks/use-product";
import { Message, type ProductForm } from "./form-parts";

/** The three pictures: the shape the store shows each in, and the size to upload */
const SLOTS = [
  {
    name: "image",
    aspect: "aspect-square",
    size: "512 × 512",
    required: true,
    width: "max-w-72",
  },
  {
    name: "cardImage",
    aspect: "aspect-[3/4]",
    size: "600 × 800",
    required: false,
    width: "max-w-64",
  },
  {
    name: "banner",
    aspect: "aspect-[16/5]",
    size: "1920 × 600",
    required: false,
    width: "",
  },
] as const;

export default function ProductImages({
  form,
  disabled,
}: {
  form: ProductForm;
  disabled?: boolean;
}) {
  const t = useTranslations("Products");
  const nameEn = useWatch({ control: form.control, name: "nameEn" });

  const slot = ({
    name,
    aspect,
    size,
    required,
    width,
  }: (typeof SLOTS)[number]) => (
    <SectionCard
      key={name}
      title={
        <span className="flex items-center justify-between gap-2">
          {t(`images.${name}.title`)}
          <Badge
            variant={required ? "primary" : "neutral"}
            tone="subtle"
            shape="rounded"
          >
            {required ? t("required") : t("optional")}
          </Badge>
        </span>
      }
    >
      <FormField
        control={form.control}
        name={name}
        render={({ field, fieldState }) => (
          <FormItem className="w-full">
            <FormLabel className="sr-only">
              {t(`images.${name}.title`)}
            </FormLabel>
            <div className="space-y-1 text-xs leading-5 text-weaker">
              <p>{t(`images.${name}.where`)}</p>
              <p dir="auto">
                {t("images.recommended", { size })} ·{" "}
                {t(`images.${name}.fallback`)}
              </p>
            </div>
            <ImageUploader
              value={field.value}
              onChange={field.onChange}
              upload={uploadProductImage}
              alt={nameEn}
              required={required}
              invalid={Boolean(fieldState.error)}
              disabled={disabled}
              aspect={aspect}
              className={`mx-auto w-full ${width}`}
            />
            <Message />
          </FormItem>
        )}
      />
    </SectionCard>
  );

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 md:grid-cols-2">
        {slot(SLOTS[0])}
        {slot(SLOTS[1])}
      </div>
      {slot(SLOTS[2])}
    </div>
  );
}
