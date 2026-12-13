"use client";

import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Link2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";
import { useSlideActions } from "../_hooks/use-store-content";
import SlideDialog from "./slide-dialog";

/** The home page banner: add, change, turn off, reorder and delete slides */
export default function SlidesManager({ slides }: { slides: HomeSlide[] }) {
  const t = useTranslations("StoreContent");
  const locale = useLocale();
  const { remove, toggle, sort } = useSlideActions();
  const busy = sort.isPending;

  function move(index: number, by: -1 | 1) {
    const ids = slides.map((s) => s.id);
    const [id] = ids.splice(index, 1);
    ids.splice(index + by, 0, id);
    sort.mutate(ids);
  }

  return (
    <SectionCard title={t("slides")}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-weaker">{t("slides_hint")}</p>
        <SlideDialog>
          <Button className="rounded-lg">
            <Plus className="size-4" />
            {t("add_slide")}
          </Button>
        </SlideDialog>
      </div>

      {slides.length === 0 ? (
        <SlideDialog>
          <button
            type="button"
            className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-border-default py-10 text-sm text-weaker transition-colors hover:border-brand-primary hover:text-brand-primary"
          >
            <ImagePlus className="size-8" />
            {t("no_slides")}
          </button>
        </SlideDialog>
      ) : (
        <ul className="space-y-3">
          {slides.map((slide, i) => {
            const title =
              (locale === "ar" ? slide.titleAr : slide.titleEn) ||
              slide.titleAr ||
              slide.titleEn;
            return (
              <li
                key={slide.id}
                className={cn(
                  "flex flex-wrap items-center gap-4 rounded-2xl border border-border-default p-3",
                  !slide.isActive && "opacity-60",
                )}
              >
                <div className="relative aspect-[8/3] w-48 shrink-0 overflow-hidden rounded-xl bg-surface-neutral">
                  <Image
                    src={slide.imageUrl}
                    alt=""
                    fill
                    sizes="192px"
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="truncate font-semibold text-strong">
                    {title || t("untitled")}
                  </p>
                  {slide.linkUrl ? (
                    <p
                      dir="ltr"
                      className="flex items-center gap-1 truncate text-xs text-weaker"
                    >
                      <Link2 className="size-3.5 shrink-0" />
                      {slide.linkUrl}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-1">
                  <Switch
                    checked={slide.isActive}
                    disabled={toggle.isPending}
                    onCheckedChange={(isActive) =>
                      toggle.mutate({ id: slide.id, isActive })
                    }
                    aria-label={t("shown")}
                  />
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg"
                    disabled={busy || i === 0}
                    onClick={() => move(i, -1)}
                    aria-label={t("move_up")}
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg"
                    disabled={busy || i === slides.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label={t("move_down")}
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <SlideDialog slide={slide}>
                    <Button
                      variant="ghost"
                      size="icon-md"
                      className="rounded-lg"
                      aria-label={t("edit_slide")}
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </SlideDialog>
                  <DeleteConfirmAlert
                    title={t("delete_title")}
                    description={t("delete_description")}
                    confirmLabel={t("delete")}
                    cancelLabel={t("close")}
                    onConfirm={() => remove.mutate(slide.id)}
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
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
