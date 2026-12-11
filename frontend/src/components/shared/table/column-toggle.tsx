/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Columns2 } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";

export type ColumnDef = {
  key: string;
  headName: string;
  className?: string;
};

interface ColumnToggleProps {
  columns: ColumnDef[];
  visibleColumns: Set<string>;
  onToggle: (_key: string, _checked: boolean) => void;
  /** Optional visible label next to the icon (e.g. "Customize columns"). */
  label?: string;
  className?: string;
}

export function ColumnToggle({
  columns,
  visibleColumns,
  onToggle,
  label,
  className,
}: ColumnToggleProps) {
  const t = useTranslations();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size={label ? "md" : "icon-md"}
          className={cn(
            className,
            "rounded-sm",
            label && "gap-2 px-3 font-medium",
          )}
        >
          <Columns2 size={20} />
          {label ? <span>{label}</span> : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-48 py-0 px-0 bg-surface-raised border border-border-weakest shadow-lg rounded-xl"
      >
        <div className="flex flex-col">
          {columns.map((col) => {
            const checked = visibleColumns.has(col.key);
            const inputId = `column-toggle-${col.key}`;
            return (
              <label
                key={col.key}
                htmlFor={inputId}
                className="flex cursor-pointer items-center gap-2 border-b border-border-weakest px-2 py-4 transition-colors last:border-b-0 hover:bg-surface-neutral"
              >
                <input
                  id={inputId}
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={(event) => onToggle(col.key, event.target.checked)}
                />
                <Checkbox
                  checked={checked}
                  tabIndex={-1}
                  className="pointer-events-none"
                  aria-hidden
                />
                <span className="flex-1 text-right text-sm text-strong">
                  {t(col.headName)}
                </span>
              </label>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function useColumnVisibility(columns: ColumnDef[]) {
  const [visibleColumns, setVisibleColumns] = React.useState<Set<string>>(
    () => new Set(columns.map((c) => c.key)),
  );

  const toggle = React.useCallback((key: string, checked: boolean) => {
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      if (checked) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const filteredHeaders = columns
    .filter((c) => visibleColumns.has(c.key))
    .map(({ key: _key, ...rest }) => rest);

  return { visibleColumns, toggle, filteredHeaders };
}
