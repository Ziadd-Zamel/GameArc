"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Horizontal category filter for the store: icon + label chips, scrolls sideways on small screens. */
export default function CategoryChips({
  items,
  value,
  onValueChange,
  className,
}: {
  items: { id: string; label: string; icon?: ReactNode }[];
  value: string;
  onValueChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {items.map((it) => {
        const active = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(it.id)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors [&_svg]:size-4",
              active
                ? "bg-navy text-off-white dark:bg-cta dark:text-on-cta"
                : "bg-surface-raised text-weak shadow-xs hover:text-strong",
            )}
          >
            {it.icon}
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
