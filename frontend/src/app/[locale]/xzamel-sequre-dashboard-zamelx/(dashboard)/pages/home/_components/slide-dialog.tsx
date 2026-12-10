"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { type Control, type FieldPath, useForm } from "react-hook-form";
import { ImageUploader } from "@/components/shared/form/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import {
  type SlideFields,
  useSlideSchema,
} from "@/lib/schemas/store-content.schema";
import { uploadSlideImage, useSaveSlide } from "../_hooks/use-store-content";

type TextName = Exclude<
  FieldPath<SlideFields>,
  | "image"
  | "mobileImage"
  | "isActive"
  | `image.${string}`
  | `mobileImage.${string}`
>;

function TextField({
  control,
  name,
  label,
  ltr,
  maxLength,
  hint,
}: {
  control: Control<SlideFields>;
  name: TextName;
  label: string;
  ltr?: boolean;
  maxLength: number;
  hint?: string;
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
              value={field.value ?? ""}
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

function defaults(slide?: HomeSlide): SlideFields {
  return {
    image: slide ? { path: slide.imagePath, url: slide.imageUrl } : null,
    mobileImage:
      slide?.mobileImagePath && slide.mobileImageUrl
        ? { path: slide.mobileImagePath, url: slide.mobileImageUrl }
        : null,
    titleEn: slide?.titleEn ?? "",
    titleAr: slide?.titleAr ?? "",
    subtitleEn: slide?.subtitleEn ?? "",
    subtitleAr: slide?.subtitleAr ?? "",
    buttonEn: slide?.buttonEn ?? "",
    buttonAr: slide?.buttonAr ?? "",
    linkUrl: slide?.linkUrl ?? "",
    isActive: slide?.isActive ?? true,
  };
}

/** Add a slide, or change one when `slide` is given */
export default function SlideDialog({
  slide,
  children,
}: {
  slide?: HomeSlide;
  children: React.ReactNode;
}) {
  const t = useTranslations("StoreContent");
  const [open, setOpen] = useState(false);
  const { isPending, saveSlide } = useSaveSlide();
  const form = useForm<SlideFields>({
    resolver: zodResolver(useSlideSchema()),
    defaultValues: defaults(slide),
  });
  const control = form.control;

  function onOpenChange(next: boolean) {
    if (next) form.reset(defaults(slide));
    setOpen(next);
  }

  function onSubmit(values: SlideFields) {
    if (!values.image) return;
    saveSlide(
      {
        id: slide?.id,
        imagePath: values.image.path,
        mobileImagePath: values.mobileImage?.path ?? null,
        titleEn: values.titleEn,
        titleAr: values.titleAr,
        subtitleEn: values.subtitleEn,
        subtitleAr: values.subtitleAr,
        buttonEn: values.buttonEn,
        buttonAr: values.buttonAr,
        linkUrl: values.linkUrl,
        isActive: values.isActive,
      },
      { onSuccess: () => setOpen(false) },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{slide ? t("edit_slide") : t("add_slide")}</DialogTitle>
          <DialogDescription>{t("slide_hint")}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
              <FormField
                control={control}
                name="image"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>{t("image_wide")}</FormLabel>
                    <ImageUploader
                      value={field.value ?? null}
                      onChange={field.onChange}
                      upload={uploadSlideImage}
                      aspect="aspect-[8/3]"
                      required
                      invalid={Boolean(fieldState.error)}
                    />
                    <FormDescription>{t("image_wide_hint")}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name="mobileImage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("image_mobile")}</FormLabel>
                    <ImageUploader
                      value={field.value ?? null}
                      onChange={field.onChange}
                      upload={uploadSlideImage}
                      aspect="aspect-square"
                    />
                    <FormDescription>{t("image_mobile_hint")}</FormDescription>
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <TextField
                control={control}
                name="titleAr"
                label={t("title_ar")}
                maxLength={120}
              />
              <TextField
                control={control}
                name="titleEn"
                label={t("title_en")}
                maxLength={120}
                ltr
              />
              <TextField
                control={control}
                name="subtitleAr"
                label={t("subtitle_ar")}
                maxLength={250}
              />
              <TextField
                control={control}
                name="subtitleEn"
                label={t("subtitle_en")}
                maxLength={250}
                ltr
              />
              <TextField
                control={control}
                name="buttonAr"
                label={t("button_ar")}
                maxLength={40}
              />
              <TextField
                control={control}
                name="buttonEn"
                label={t("button_en")}
                maxLength={40}
                ltr
              />
            </div>
            <TextField
              control={control}
              name="linkUrl"
              label={t("link")}
              hint={t("link_hint")}
              maxLength={255}
              ltr
            />

            <FormField
              control={control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 rounded-xl bg-surface-neutral p-3">
                  <FormLabel className="text-strong">{t("shown")}</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit" className="rounded-lg" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {slide ? t("save") : t("add_slide")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
