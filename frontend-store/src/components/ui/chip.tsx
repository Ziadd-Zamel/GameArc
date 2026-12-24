"use client";

import * as React from "react";
import { cn } from "cn";
import { CheckIcon, XIcon } from "lucide-react";
import { Toggle as TogglePrimitive } from "radix-ui";

/*
 * GameArc chip: the shadcn/ui Toggle reshaped into the old kit's filter chip. A 36px pill with a light
 * edge; selected turns navy with white text. In multi-select groups (`check`) a selected chip also shows a
 * check, so the state never depends on colour alone. An optional count sits at the end.
 * RemovableChip: a chosen value with its own remove button. ChipGroup: a labelled row that wraps or scrolls.
 */
function Chip({
  className,
  check = false,
  count,
  icon,
  force,
  children,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & {
  check?: boolean;
  count?: number;
  icon?: React.ReactNode;
  force?: "hover" | "focus";
}) {
  return (
    <TogglePrimitive.Root
      data-slot="chip"
      data-force={force}
      className={cn(
        "group/chip inline-flex h-9 max-w-full flex-none cursor-pointer items-center gap-2 rounded-full bg-surface px-3.5 text-[14px] leading-[1.3] font-semibold whitespace-nowrap text-fg-strong shadow-[inset_0_0_0_1px_var(--chip-edge)] outline-none",
        "transition-[background-color,color,box-shadow] duration-(--duration-fast) has-[>[data-slot=chip-lead]]:ps-3 [&_svg]:size-4 [&_svg]:flex-none [&_svg]:stroke-[1.75]",
        "not-disabled:not-data-[state=on]:hover:bg-hover not-disabled:not-data-[state=on]:hover:shadow-[inset_0_0_0_1px_var(--border-control)] data-[force=hover]:not-data-[state=on]:bg-hover data-[force=hover]:not-data-[state=on]:shadow-[inset_0_0_0_1px_var(--border-control)]",
        "data-[state=on]:bg-navy data-[state=on]:text-white data-[state=on]:shadow-none data-[state=on]:hover:bg-deep-blue data-[state=on]:[&_svg]:stroke-[2.5] dark:data-[state=on]:bg-fg-strong dark:data-[state=on]:text-page dark:data-[state=on]:hover:bg-fg-body",
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-2 data-[force=focus]:outline-focus-ring",
        "disabled:cursor-not-allowed disabled:bg-[#f3f5f8] disabled:text-fg-disabled disabled:shadow-none dark:disabled:bg-sunken",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span data-slot="chip-lead" className="contents">
          {icon}
        </span>
      ) : null}
      {check ? <CheckIcon aria-hidden className="hidden group-data-[state=on]/chip:block" /> : null}
      <span className="min-w-0 truncate">{children}</span>
      {count !== undefined ? (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[rgb(11_31_61/0.08)] px-1.5 text-[12px] font-bold text-fg-body tabular-nums group-data-[state=on]/chip:bg-lime group-data-[state=on]/chip:text-navy dark:bg-hover dark:group-data-[state=on]/chip:bg-navy dark:group-data-[state=on]/chip:text-lime">
          {count}
        </span>
      ) : null}
    </TogglePrimitive.Root>
  );
}

/** A chosen value as a chip with its own remove button, named "Remove <value>" by `removeLabel`. */
function RemovableChip({
  children,
  removeLabel,
  onRemove,
  className,
}: {
  children: React.ReactNode;
  removeLabel: string;
  onRemove: () => void;
  className?: string;
}) {
  return (
    <span
      data-slot="removable-chip"
      className={cn(
        "inline-flex h-9 max-w-full flex-none items-center gap-0.5 rounded-full bg-accent-subtle ps-3.5 pe-1 text-[14px] font-semibold whitespace-nowrap text-accent-text shadow-[inset_0_0_0_1px_rgb(46_111_214/0.2)]",
        className,
      )}
    >
      <span className="min-w-0 truncate">{children}</span>
      <button
        type="button"
        aria-label={removeLabel}
        onClick={onRemove}
        className="relative grid size-7 flex-none cursor-pointer place-items-center rounded-full outline-none before:absolute before:-inset-1 hover:bg-[rgb(46_111_214/0.14)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus-ring [&>svg]:size-4"
      >
        <XIcon aria-hidden />
      </button>
    </span>
  );
}

/** A labelled group of chips. `scroll` keeps one row that scrolls sideways (phones). */
function ChipGroup({
  label,
  scroll,
  className,
  children,
}: {
  label: string;
  scroll?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="chip-group"
      className={cn(
        "flex flex-wrap items-center gap-2",
        scroll &&
          "-m-[3px] flex-nowrap overflow-x-auto p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {children}
    </div>
  );
}

export { Chip, ChipGroup, RemovableChip };
