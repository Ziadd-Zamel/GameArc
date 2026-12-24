"use client";

import type * as React from "react";
import { cn } from "cn";
import { CheckIcon } from "lucide-react";

import { RegionMark } from "@/components/features/catalogue/region";

/*
 * ChoiceChips: the product page's region switch: one tile per choice, drawn like the packages below it (white tile,
 * thin edge; the chosen one has the royal edge, light royal fill and a check on its corner). The flag sits over the
 * name and what it starts from. A choice with nothing to buy stays visible but greyed, and can't be chosen.
 * Every choice always shows.
 */
type Choice = {
  id: string;
  label: string;
  /** the full name when label is shortened */ title?: string;
  flag: string;
  /** a short line under the name (what it starts from) */
  note?: React.ReactNode;
  /** nothing to buy here: shown, but can't be chosen */
  disabled?: boolean;
};

function ChoiceChips({
  label,
  choices,
  value,
  onValueChange,
}: {
  /** The group's accessible name */
  label: string;
  choices: Choice[];
  value: string | undefined;
  onValueChange: (id: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(98px,1fr))]"
    >
      {choices.map((c) => (
        <button
          key={c.id}
          type="button"
          disabled={c.disabled}
          aria-pressed={c.id === value && !c.disabled}
          onClick={() => onValueChange(c.id)}
          className={cn(
            "group/chip relative flex min-w-0 cursor-pointer flex-col items-center justify-start gap-1.5 rounded-[12px] bg-surface px-1 pt-3 pb-2.5 text-center text-[13px] leading-tight font-bold text-fg-strong shadow-[inset_0_0_0_1px_var(--border-subtle)] outline-none transition-[background-color,box-shadow] duration-150",
            "enabled:hover:not-aria-pressed:shadow-[inset_0_0_0_1px_var(--border-control),var(--shadow-sm)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring",
            "aria-pressed:bg-accent-subtle aria-pressed:shadow-[inset_0_0_0_2px_var(--accent-solid),0_6px_16px_-10px_rgb(46_111_214/0.7)]",
            "disabled:cursor-not-allowed disabled:bg-[#f6f8fb] disabled:text-fg-muted disabled:shadow-none dark:disabled:bg-white/4",
          )}
        >
          <span
            aria-hidden
            className="absolute end-1.5 top-1.5 grid size-[18px] scale-50 place-items-center rounded-full bg-accent-solid text-white opacity-0 transition-[opacity,scale] duration-150 group-aria-pressed/chip:scale-100 group-aria-pressed/chip:opacity-100 motion-reduce:transition-none [&>svg]:size-3 [&>svg]:stroke-3"
          >
            <CheckIcon />
          </span>
          <span className="grid h-[24px] w-[34px] flex-none place-items-center overflow-hidden rounded-[4px] bg-navy text-lime shadow-[0_0_0_1px_rgb(11_31_61/0.12)] group-disabled/chip:opacity-45 group-disabled/chip:grayscale has-[[data-flag]]:bg-transparent dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]">
            <RegionMark
              code={c.flag}
              className="h-[24px] w-[34px] max-w-none flex-none rounded-none [&:not([data-flag])]:size-[15px] [&:not([data-flag])]:text-lime"
            />
          </span>
          <span dir="auto" title={c.title} className="line-clamp-2 max-w-full text-balance">
            {c.label}
            {c.title ? <span className="sr-only"> ({c.title})</span> : null}
          </span>
          {c.note ? (
            <span className="mt-auto text-[12px] leading-4 font-semibold whitespace-nowrap text-fg-muted tabular-nums group-aria-pressed/chip:text-accent-text">
              {c.note}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

export { ChoiceChips };
export type { Choice };
