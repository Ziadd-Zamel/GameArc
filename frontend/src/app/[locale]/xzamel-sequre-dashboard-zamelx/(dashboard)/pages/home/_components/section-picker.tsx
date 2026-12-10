"use client";

import {
  ArrowDown,
  ArrowUp,
  Check,
  EyeOff,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";
import { useSaveHomeSection } from "../_hooks/use-home-page";

/**
 * One hand-picked home section: pick categories or products from the system, put them in order, turn the
 * section on or off, then save. `options` are what may be picked (already filtered by kind).
 */
export default function SectionPicker({
  section,
  options,
}: {
  section: HomeSection;
  options: HomePick[];
}) {
  // Translation
  const t = useTranslations("HomePage");
  const locale = useLocale();
  const nameOf = (p: HomePick) => (locale === "ar" ? p.nameAr : p.nameEn);

  // Save hook
  const { isPending, saveHomeSection } = useSaveHomeSection();

  // Picks and switch, saved together
  const [picks, setPicks] = useState(section.items);
  const [isActive, setIsActive] = useState(section.isActive);
  const [open, setOpen] = useState(false);

  const dirty =
    isActive !== section.isActive ||
    picks.map((p) => p.id).join() !== section.items.map((p) => p.id).join();
  const full = picks.length >= section.limit;
  const available = options.filter((o) => !picks.some((p) => p.id === o.id));

  function move(index: number, by: -1 | 1) {
    const next = [...picks];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    setPicks(next);
  }

  return (
    <SectionCard title={t(`section.${section.key}`)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-weaker">
          {t(`section_hint.${section.key}`, { limit: section.limit })}
        </p>
        <label className="flex items-center gap-2 text-sm font-medium text-strong">
          <Switch checked={isActive} onCheckedChange={setIsActive} />
          {t("shown")}
        </label>
      </div>

      {picks.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-border-default py-8 text-center text-sm text-weaker">
          {t("nothing_picked")}
        </p>
      ) : (
        <ol className="grid gap-2 sm:grid-cols-2">
          {picks.map((pick, i) => (
            <li
              key={pick.id}
              className={cn(
                "flex items-center gap-3 rounded-xl border border-border-default p-2",
                !pick.isActive && "opacity-60",
              )}
            >
              <span className="w-5 text-center text-xs font-semibold text-weaker">
                {i + 1}
              </span>
              <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-surface-neutral">
                {pick.imageUrl ? (
                  <Image
                    src={pick.imageUrl}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                    unoptimized
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-strong">
                  {nameOf(pick)}
                </p>
                {!pick.isActive ? (
                  <p className="flex items-center gap-1 text-xs text-weaker">
                    <EyeOff className="size-3" />
                    {t("hidden_item")}
                  </p>
                ) : null}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-md"
                className="rounded-lg"
                disabled={i === 0}
                onClick={() => move(i, -1)}
                aria-label={t("move_up")}
              >
                <ArrowUp className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-md"
                className="rounded-lg"
                disabled={i === picks.length - 1}
                onClick={() => move(i, 1)}
                aria-label={t("move_down")}
              >
                <ArrowDown className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-md"
                className="rounded-lg text-red"
                onClick={() => setPicks(picks.filter((p) => p.id !== pick.id))}
                aria-label={t("remove")}
              >
                <X className="size-4" />
              </Button>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="rounded-lg"
              disabled={full}
            >
              <Plus className="size-4" />
              {full
                ? t("full", { limit: section.limit })
                : t(`add.${section.key}`)}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="start">
            <Command>
              <CommandInput placeholder={t("search")} />
              <CommandList>
                <CommandEmpty>{t("no_results")}</CommandEmpty>
                <CommandGroup>
                  {available.map((option) => (
                    <CommandItem
                      key={option.id}
                      value={`${option.nameEn} ${option.nameAr}`}
                      onSelect={() => {
                        setPicks([...picks, option]);
                        if (picks.length + 1 >= section.limit) setOpen(false);
                      }}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {nameOf(option)}
                      </span>
                      {!option.isActive ? (
                        <EyeOff className="size-3.5 text-weaker" />
                      ) : null}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        <div className="flex items-center gap-3">
          <span className="text-sm text-weaker">
            {picks.length} / {section.limit}
          </span>
          <Button
            type="button"
            className="rounded-lg"
            disabled={!dirty || isPending}
            onClick={() =>
              saveHomeSection({
                key: section.key,
                isActive,
                ids: picks.map((p) => p.id),
              })
            }
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            {t("save")}
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
