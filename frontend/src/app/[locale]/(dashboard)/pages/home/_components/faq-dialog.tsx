"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { type Control, type FieldPath, useForm } from "react-hook-form";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  type HomeFaqFields,
  useHomeFaqSchema,
} from "@/lib/schemas/home-page.schema";
import { useSaveHomeFaq } from "../_hooks/use-home-page";

function TextField({
  control,
  name,
  label,
  ltr,
  max,
  long,
}: {
  control: Control<HomeFaqFields>;
  name: Exclude<FieldPath<HomeFaqFields>, "isActive">;
  label: string;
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
                rows={4}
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
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

const defaults = (faq?: HomeFaq): HomeFaqFields => ({
  questionAr: faq?.questionAr ?? "",
  questionEn: faq?.questionEn ?? "",
  answerAr: faq?.answerAr ?? "",
  answerEn: faq?.answerEn ?? "",
  isActive: faq?.isActive ?? true,
});

/** Add a question, or change one when `faq` is given */
export default function FaqDialog({
  faq,
  children,
}: {
  faq?: HomeFaq;
  children: React.ReactNode;
}) {
  // Translation
  const t = useTranslations("HomePage");

  // FAQ hook
  const { isPending, saveHomeFaq } = useSaveHomeFaq();

  // Schema and form
  const [open, setOpen] = useState(false);
  const form = useForm<HomeFaqFields>({
    resolver: zodResolver(useHomeFaqSchema()),
    defaultValues: defaults(faq),
  });
  const control = form.control;

  function onOpenChange(next: boolean) {
    if (next) form.reset(defaults(faq));
    setOpen(next);
  }

  // Submit
  const onSubmit = (values: HomeFaqFields) =>
    saveHomeFaq(
      { id: faq?.id, ...values },
      { onSuccess: () => setOpen(false) },
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{faq ? t("edit_faq") : t("add_faq")}</DialogTitle>
          <DialogDescription>{t("faq_hint")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <TextField
                control={control}
                name="questionAr"
                label={t("question_ar")}
                max={300}
              />
              <TextField
                control={control}
                name="questionEn"
                label={t("question_en")}
                max={300}
                ltr
              />
              <TextField
                control={control}
                name="answerAr"
                label={t("answer_ar")}
                max={2000}
                long
              />
              <TextField
                control={control}
                name="answerEn"
                label={t("answer_en")}
                max={2000}
                long
                ltr
              />
            </div>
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
