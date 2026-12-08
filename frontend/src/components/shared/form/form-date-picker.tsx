"use client";

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";

type FormDatePickerProps = {
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  placeholder?: string;
  size?: "default" | "dashboard";
  disabled?: boolean;
};

export default function FormDatePicker({
  value,
  onChange,
  placeholder,
  size = "default",
  disabled = false,
}: FormDatePickerProps) {
  const t = useTranslations("Filters");
  const isDashboard = size === "dashboard";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "flex w-full min-w-0 items-center gap-3 cursor-pointer border transition-all duration-300 outline-none text-sm",
            isDashboard
              ? "h-10 rounded-sm border-border-default bg-[var(--bg-surface-neutral)] p-2 dark:bg-[var(--bg-surface-neutral)] focus:ring-1 focus:ring-brand-primary disabled:cursor-not-allowed disabled:opacity-50"
              : "h-12 rounded-full px-6 bg-[var(--bg-surface-neutral)] border-[var(--border-default)] dark:bg-[var(--bg-neutral-weakest)] dark:border-[var(--border-default)] hover:border-[var(--border-default)] dark:hover:border-[var(--border-weak)] focus:border-primary-500 focus:bg-[var(--bg-surface-neutral)] focus:ring-0 dark:focus:border-primary-400 dark:focus:bg-[var(--bg-surface-neutral)]",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0",
            "[&_svg]:size-4 [&_svg]:text-[var(--text-weakest)] dark:[&_svg]:text-[var(--text-weaker)]",
          )}
        >
          <CalendarIcon />
          {value ? (
            <span className="text-slate-700 dark:text-gray-200">
              {format(new Date(value), "PPP")}
            </span>
          ) : (
            <span className="text-[var(--text-weakest)] dark:text-[var(--text-weaker)]">
              {placeholder ?? t("pick_date")}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto max-w-[calc(100vw-1.5rem)] overflow-hidden border-0 p-0"
        align="start"
        side="bottom"
        sideOffset={8}
        collisionPadding={12}
      >
        <div className="p-3 sm:p-4">
          <Calendar
            mode="single"
            className="[--cell-size:2rem] sm:[--cell-size:--spacing(9)]"
            selected={value ? new Date(value) : undefined}
            onSelect={(date) => onChange(date ? format(date, "yyyy-MM-dd") : null)}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
