"use client";

import {
  ArrowDown,
  ArrowUp,
  MessageCircleQuestion,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";
import { useHomeFaqActions } from "../_hooks/use-home-page";
import FaqDialog from "./faq-dialog";

/** The questions at the bottom of the home page: add, change, turn off, reorder and delete */
export default function FaqsManager({ faqs }: { faqs: HomeFaq[] }) {
  // Translation
  const t = useTranslations("HomePage");
  const locale = useLocale();

  // FAQ actions hook
  const { remove, toggle, sort } = useHomeFaqActions();

  function move(index: number, by: -1 | 1) {
    const ids = faqs.map((f) => f.id);
    const [id] = ids.splice(index, 1);
    ids.splice(index + by, 0, id);
    sort.mutate(ids);
  }

  return (
    <SectionCard title={t("faqs")}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-weaker">{t("faqs_hint")}</p>
        <FaqDialog>
          <Button className="rounded-lg">
            <Plus className="size-4" />
            {t("add_faq")}
          </Button>
        </FaqDialog>
      </div>

      {faqs.length === 0 ? (
        <FaqDialog>
          <button
            type="button"
            className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-border-default py-10 text-sm text-weaker transition-colors hover:border-brand-primary hover:text-brand-primary"
          >
            <MessageCircleQuestion className="size-8" />
            {t("no_faqs")}
          </button>
        </FaqDialog>
      ) : (
        <ul className="space-y-2">
          {faqs.map((faq, i) => (
            <li
              key={faq.id}
              className={cn(
                "flex flex-wrap items-center gap-3 rounded-xl border border-border-default p-3",
                !faq.isActive && "opacity-60",
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-strong">
                  {locale === "ar" ? faq.questionAr : faq.questionEn}
                </p>
                <p className="truncate text-sm text-weaker">
                  {locale === "ar" ? faq.answerAr : faq.answerEn}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Switch
                  checked={faq.isActive}
                  disabled={toggle.isPending}
                  onCheckedChange={(isActive) =>
                    toggle.mutate({ id: faq.id, isActive })
                  }
                  aria-label={t("shown")}
                />
                <Button
                  variant="ghost"
                  size="icon-md"
                  className="rounded-lg"
                  disabled={sort.isPending || i === 0}
                  onClick={() => move(i, -1)}
                  aria-label={t("move_up")}
                >
                  <ArrowUp className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-md"
                  className="rounded-lg"
                  disabled={sort.isPending || i === faqs.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={t("move_down")}
                >
                  <ArrowDown className="size-4" />
                </Button>
                <FaqDialog faq={faq}>
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg"
                    aria-label={t("edit_faq")}
                  >
                    <Pencil className="size-4" />
                  </Button>
                </FaqDialog>
                <DeleteConfirmAlert
                  title={t("delete_faq_title")}
                  description={t("delete_faq_description")}
                  confirmLabel={t("delete")}
                  cancelLabel={t("cancel")}
                  onConfirm={() => remove.mutate(faq.id)}
                  isPending={remove.isPending}
                >
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg text-red"
                    aria-label={t("delete")}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </DeleteConfirmAlert>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
