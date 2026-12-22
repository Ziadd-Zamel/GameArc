"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "cn";

import { RegionMark } from "@/components/features/catalogue/region";
import type { Artwork } from "@/components/features/types";

/*
 * ChoiceChips: the product page's one-of-many switch (the country of a gift card, a game's package groups), drawn as a
 * segmented tray: a soft track holding one tile per choice (a round flag or the group's art over its name, and an
 * optional count); the chosen tile is raised white with a lime mark. The tray scrolls sideways on phones and wraps
 * into a grid on wide screens.
 */
type Choice = {
  id: string;
  label: string;
  /** the full name when label is shortened */ title?: string;
  flag?: string;
  art?: Artwork | null;
  count?: number;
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
  // Countries share an even grid (short names). Package groups have long names, so each tile grows to its whole name
  // and the tiles share the row; a tile that does not fit moves to the next row whole, never cut.
  const groups = !choices.some((c) => c.flag);
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "gap-1 rounded-[16px] bg-hover p-1 dark:bg-white/6",
        groups
          ? "flex flex-wrap"
          : "grid grid-cols-[repeat(auto-fill,minmax(78px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(96px,1fr))]",
      )}
    >
      {choices.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === value}
          onClick={() => onValueChange(c.id)}
          className={cn(
            groups && "min-w-[84px] flex-[1_0_auto] px-4",
            "group/chip relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] px-2.5 pt-2.5 pb-2 text-center text-[12px] leading-tight font-bold text-fg-muted outline-none transition-[background-color,color,box-shadow] duration-150",
            "hover:bg-surface/60 hover:text-fg-strong focus-visible:shadow-[0_0_0_3px_var(--focus-ring)]",
            "aria-pressed:bg-surface aria-pressed:text-fg-strong aria-pressed:shadow-[0_1px_2px_rgb(11_31_61/0.12),0_6px_16px_-8px_rgb(11_31_61/0.35)] dark:aria-pressed:bg-white/12 dark:aria-pressed:text-white",
            "after:absolute after:bottom-1 after:h-[3px] after:w-5 after:rounded-full after:bg-lime after:opacity-0 after:transition-opacity aria-pressed:after:opacity-100",
          )}
        >
          {c.flag ? (
            <span className="grid h-[22px] w-[30px] flex-none place-items-center overflow-hidden rounded-[4px] bg-navy text-lime shadow-[0_0_0_1px_rgb(11_31_61/0.12)] has-[[data-flag]]:bg-transparent dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]">
              <RegionMark
                code={c.flag}
                className="h-[22px] w-[30px] max-w-none flex-none rounded-none [&:not([data-flag])]:size-[15px] [&:not([data-flag])]:text-lime"
              />
            </span>
          ) : c.art ? (
            <Image
              src={c.art.src}
              alt=""
              width={64}
              height={64}
              className="size-8 flex-none rounded-[9px] object-contain"
            />
          ) : null}
          <span
            dir="auto"
            title={c.title}
            className={cn(
              "max-w-full pb-1 whitespace-nowrap",
              !groups && "truncate",
              !groups && c.label.length > 10 && "text-[10.5px] tracking-[-0.02em]",
            )}
          >
            {c.label}
            {c.title ? <span className="sr-only"> ({c.title})</span> : null}
          </span>
          {c.count !== undefined ? (
            <span className="absolute top-1.5 end-1.5 inline-grid h-[18px] min-w-[18px] place-items-center rounded-full bg-surface px-1 text-[10.5px] text-fg-muted group-aria-pressed/chip:bg-lime group-aria-pressed/chip:text-navy dark:bg-white/10">
              {c.count}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

export { ChoiceChips };
export type { Choice };
