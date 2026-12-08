"use client";

import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";

type Props = {
  className?: string;
  translationNamespace?: string;
};

function parseDateRange(from: string | null, to: string | null): DateRange | undefined {
  if (!from) return undefined;
  return {
    from: new Date(from),
    to: to ? new Date(to) : undefined,
  };
}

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

export default function FilterDateRange({ className, translationNamespace = "Filters" }: Props) {
  const t = useTranslations(translationNamespace);
  const isCompact = useIsCompact();

  // Query State
  const [{ date_from, date_to }, setDates] = useQueryStates(
    {
      date_from: parseAsString,
      date_to: parseAsString,
      page: parseAsString,
      per_page: parseAsString,
    },
    {
      shallow: false,
      history: "push",
      scroll: false,
    },
  );

  // Applied range from URL
  const selected = React.useMemo(() => parseDateRange(date_from, date_to), [date_from, date_to]);

  // Draft while popover is open
  const [draft, setDraft] = React.useState<DateRange | undefined>(selected);
  const [open, setOpen] = React.useState(false);

  // Start each opening from the range in the URL
  const handleOpenChange = (next: boolean) => {
    if (next) setDraft(parseDateRange(date_from, date_to));
    setOpen(next);
  };

  const handleApply = () => {
    if (!draft?.from) {
      void setDates({ date_from: null, date_to: null, page: null, per_page: null });
    } else {
      const toDate = draft.to ?? draft.from;
      void setDates({
        date_from: format(draft.from, "yyyy-MM-dd"),
        date_to: format(toDate, "yyyy-MM-dd"),
        page: null,
        per_page: null,
      });
    }
    setOpen(false);
  };

  const handleCancel = () => {
    setDraft(selected);
    setOpen(false);
  };

  const formatDate = (date?: Date) =>
    date ? format(date, isCompact ? "d MMM yyyy" : "d MMMM yyyy") : "—";

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center justify-between flex-row-reverse bg-[var(--bg-surface-neutral)] dark:bg-[var(--bg-surface-neutral)] border-border-default p-2 h-10 rounded-sm w-full sm:max-w-60 text-weaker",
            "cursor-pointer border transition-all duration-300 outline-none text-sm",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0",
            "[&_svg]:size-4 [&_svg]:text-[var(--text-weakest)] dark:[&_svg]:text-[var(--text-weaker)]",
            className,
          )}
        >
          <CalendarIcon className="h-4 w-4" />
          {selected?.from ? (
            selected.to && selected.from.getTime() !== selected.to.getTime() ? (
              <>
                {format(selected.from, "LLL dd, y")} - {format(selected.to, "LLL dd, y")}
              </>
            ) : (
              format(selected.from, "LLL dd, y")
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
