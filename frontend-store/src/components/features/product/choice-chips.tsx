"use client";

import * as React from "react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { RegionMark } from "@/components/features/catalogue/region";

/*
 * ChoiceChips: the product page's region switch, drawn as a
 * segmented tray: a soft track holding one tile per choice (the flag over its name); the chosen tile is raised white with a lime mark. The tray scrolls sideways on phones and wraps
 * into a grid on wide screens. A long list (with moreLabel) shows its first few and a "show all" button.
 */
type Choice = {
  id: string;
  label: string;
  /** the full name when label is shortened */ title?: string;
  flag: string;
};

function ChoiceChips({
  label,
  choices,
  value,
  onValueChange,
  moreLabel,
}: {
  /** The group's accessible name */
  label: string;
  choices: Choice[];
  value: string | undefined;
  onValueChange: (id: string) => void;
  /** Shortens a list of more than eight to the first six; the button that opens the rest */
  moreLabel?: string;
}) {
  const [all, setAll] = React.useState(false);
  const short = Boolean(moreLabel) && !all && choices.length > 8;
  const shown = short ? choices.filter((c, i) => i < 6 || c.id === value) : choices;
  const tray = (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-[repeat(auto-fill,minmax(78px,1fr))] gap-1 rounded-[16px] bg-hover p-1 sm:grid-cols-[repeat(auto-fill,minmax(96px,1fr))] dark:bg-white/6"
    >
      {shown.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === value}
          onClick={() => onValueChange(c.id)}
          className={cn(
            "group/chip relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] px-2.5 pt-2.5 pb-2 text-center text-[12px] leading-tight font-bold text-fg-muted outline-none transition-[background-color,color,box-shadow] duration-150",
            "hover:bg-surface/60 hover:text-fg-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring",
            "aria-pressed:bg-surface aria-pressed:text-fg-strong aria-pressed:shadow-[0_1px_2px_rgb(11_31_61/0.12),0_6px_16px_-8px_rgb(11_31_61/0.35)] dark:aria-pressed:bg-white/12 dark:aria-pressed:text-white",
            "after:absolute after:bottom-1 after:h-[3px] after:w-5 after:rounded-full after:bg-lime after:opacity-0 after:transition-opacity aria-pressed:after:opacity-100",
          )}
        >
          <span className="grid h-[22px] w-[30px] flex-none place-items-center overflow-hidden rounded-[4px] bg-navy text-lime shadow-[0_0_0_1px_rgb(11_31_61/0.12)] has-[[data-flag]]:bg-transparent dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]">
            <RegionMark
              code={c.flag}
              className="h-[22px] w-[30px] max-w-none flex-none rounded-none [&:not([data-flag])]:size-[15px] [&:not([data-flag])]:text-lime"
            />
          </span>
          <span
            dir="auto"
            title={c.title}
            className={cn(
              "max-w-full truncate pb-1",
              c.label.length > 10 && "text-[10.5px] tracking-[-0.02em]",
            )}
          >
            {c.label}
            {c.title ? <span className="sr-only"> ({c.title})</span> : null}
          </span>
        </button>
      ))}
    </div>
  );
  if (!short) return tray;
  return (
    <div className="flex flex-col gap-2">
      {tray}
      <Button variant="link" size="sm" className="self-center" onClick={() => setAll(true)}>
        {moreLabel}
      </Button>
    </div>
  );
}

export { ChoiceChips };
export type { Choice };
