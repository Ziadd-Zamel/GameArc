"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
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
import { Switch } from "@/components/ui/switch";
import {
  type AvatarFields,
  useAvatarSchema,
} from "@/lib/schemas/avatar.schema";
import { uploadAvatarImage, useSaveAvatar } from "../_hooks/use-avatars";

const defaults = (avatar?: Avatar): AvatarFields => ({
  image: avatar ? { path: avatar.imagePath, url: avatar.imageUrl } : null,
  isActive: avatar?.isActive ?? true,
});

/** Add an avatar, or change one when `avatar` is given */
export default function AvatarDialog({
  avatar,
  children,
}: {
  avatar?: Avatar;
  children: React.ReactNode;
}) {
  // Translation
  const t = useTranslations("Avatars");

  // Save hook
  const { isPending, saveAvatar } = useSaveAvatar();

  // Schema and form
  const [open, setOpen] = useState(false);
  const form = useForm<AvatarFields>({
    resolver: zodResolver(useAvatarSchema()),
    defaultValues: defaults(avatar),
  });

  function onOpenChange(next: boolean) {
    if (next) form.reset(defaults(avatar));
    setOpen(next);
  }

  // Submit
  function onSubmit(values: AvatarFields) {
    if (!values.image) return;
    saveAvatar(
      {
        id: avatar?.id,
        imagePath: values.image.path,
        isActive: values.isActive,
      },
      { onSuccess: () => setOpen(false) },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {avatar ? t("edit_avatar") : t("add_avatar")}
          </DialogTitle>
          <DialogDescription>{t("dialog_hint")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="image"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>{t("image")}</FormLabel>
                  <ImageUploader
                    value={field.value ?? null}
                    onChange={field.onChange}
                    upload={uploadAvatarImage}
                    aspect="aspect-square"
                    className="mx-auto w-40"
                    required
                    invalid={Boolean(fieldState.error)}
                  />
                  <FormDescription>{t("image_hint")}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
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
              <Button
                type="button"
                variant="outline"
                className="rounded-lg"
                onClick={() => setOpen(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" className="rounded-lg" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
