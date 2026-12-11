"use client";

import { differenceInCalendarDays, format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";

const triggerVariants = {
  default: cn(
    "flex w-full max-w-[250px] min-w-0 items-center gap-3 cursor-pointer rounded-full border px-6 transition-all duration-300 outline-none",
    "h-12 text-sm",
    "bg-[var(--bg-surface-neutral)] border-[var(--border-default)]",
    "dark:bg-[var(--bg-neutral-weakest)] dark:border-[var(--border-default)]",
    "hover:border-[var(--border-default)] dark:hover:border-[var(--border-weak)]",
    "focus:border-primary-500 focus:bg-[var(--bg-surface-neutral)] focus:ring-0",
    "dark:focus:border-primary-400 dark:focus:bg-[var(--bg-surface-neutral)]",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "[&_svg]:size-4 [&_svg]:text-[var(--text-weakest)] dark:[&_svg]:text-[var(--text-weaker)]",
  ),
  secondary: cn(
    "flex items-center justify-between flex-row-reverse bg-[var(--bg-surface-neutral)] dark:bg-[var(--bg-surface-neutral)] dark:border-[var(--border-default)] border-[var(--border-default)] p-2 h-9 rounded-md w-full max-w-[75%] text-weaker",
    "cursor-pointer border transition-all duration-300 outline-none text-sm",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "[&_svg]:size-4 [&_svg]:text-[var(--text-weakest)] dark:[&_svg]:text-[var(--text-weaker)]",
  ),
};

type Props = {
  value: DateRange | undefined;
  onChange: (date: DateRange | undefined) => void;
  variant?: keyof typeof triggerVariants;
  className?: string;
  /** When set, Apply validates that the range spans at most this many days (inclusive). */
  maxRangeDays?: number;
};

const COMPACT_QUERY = "(max-width: 767px)";

function useIsCompact() {
  const [isCompact, setIsCompact] = React.useState(false);

  React.useEffect(() => {
    const mql = window.matchMedia(COMPACT_QUERY);
    const onChange = () => setIsCompact(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isCompact;
}

export default function DateRangePicker({
  value,
  onChange,
  variant = "default",
  className,
  maxRangeDays,
}: Props) {
  const t = useTranslations("Filters");
  const isCompact = useIsCompact();

  const [draft, setDraft] = React.useState<DateRange | undefined>(value);
  const [open, setOpen] = React.useState(false);

  // Start each opening from the applied value
  const handleOpenChange = (next: boolean) => {
    if (next) setDraft(value);
    setOpen(next);
  };

  const isRangeValid = (): boolean => {
    if (maxRangeDays == null) return true;

    if (!draft?.from || !draft?.to) {
      toast.error(t("range_incomplete"));
      return false;
    }

    const dayCount = differenceInCalendarDays(draft.to, draft.from) + 1;
    if (dayCount > maxRangeDays) {
      toast.error(t("range_max_days", { max: maxRangeDays }));
      return false;
    }

    return true;
  };

  const handleApply = () => {
    if (!isRangeValid()) return;
    onChange(draft);
    setOpen(false);
  };

  const handleCancel = () => {
    setDraft(value);
    setOpen(false);
  };

  const formatDate = (date?: Date) =>
    date ? format(date, isCompact ? "d MMM yyyy" : "d MMMM yyyy") : "—";

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button type="button" className={cn(triggerVariants[variant], className)}>
          <CalendarIcon className="h-4 w-4" />
          {value?.from ? (
            value.to && value.from.getTime() !== value.to.getTime() ? (
              <>
                {format(value.from, "LLL dd, y")} - {format(value.to, "LLL dd, y")}
              </>
            ) : (
              format(value.from, "LLL dd, y")
            )
          ) : (
            <span>{t("pick_date_range")}</span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        className={cn(
          "w-auto max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border p-0 shadow-lg",
          "border-slate-200 bg-white",
          "dark:border-gray-600 dark:bg-gray-800",
        )}
        align="center"
        side="bottom"
        sideOffset={8}
        collisionPadding={12}
      >
        <div className="p-3 sm:p-4">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={draft?.from}
            selected={draft}
            onSelect={setDraft}
            numberOfMonths={isCompact ? 1 : 2}
            className="[--cell-size:2rem] sm:[--cell-size:--spacing(9)]"
          />
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--border-default)] px-3 py-3 dark:border-gray-600 sm:flex-row sm:items-center sm:justify-between sm:px-2">
          <div className="flex min-w-0 items-center gap-2">
            <div
              dir="ltr"
              className="flex h-9 min-w-0 flex-1 items-center justify-start rounded-md border border-[var(--border-default)] bg-[var(--bg-surface-neutral)] px-3 text-xs text-weakest dark:border-[var(--border-default)] dark:bg-[var(--bg-surface-neutral)] sm:h-10 sm:w-[168px] sm:flex-none sm:text-sm"
            >
              <span className="truncate">{formatDate(draft?.from)}</span>
            </div>
            <span className="shrink-0 text-sm text-slate-400">-</span>
            <div
              dir="ltr"
              className="flex h-9 min-w-0 flex-1 items-center justify-start rounded-md border border-[var(--border-default)] bg-[var(--bg-surface-neutral)] px-3 text-xs text-weakest dark:border-[var(--border-default)] dark:bg-[var(--bg-surface-neutral)] sm:h-10 sm:w-[168px] sm:flex-none sm:text-sm"
            >
              <span className="truncate">{formatDate(draft?.to)}</span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              onClick={handleApply}
              className="h-9 rounded-md px-3 text-sm sm:h-10 sm:px-4 sm:text-base"
              size="lg"
            >
              {t("apply")}
            </Button>
            <Button
              variant="ghost"
              onClick={handleCancel}
              className="h-9 rounded-md px-3 text-sm sm:h-10 sm:px-4 sm:text-base"
              size="lg"
            >
              {t("cancel")}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
