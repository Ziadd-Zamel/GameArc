"use client";

import * as React from "react";
import { cn } from "cn";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";

/*
 * GameArc segmented control: the shadcn/ui ToggleGroup restyled to the old kit. One choice among a few
 * options that changes how the same content is shown (view, period, unit). Not navigation (use Tabs)
 * and not filtering (use Chip). Always exactly one choice: pressing the selected one keeps it.
 * A rounded track; the selected segment is white with a royal edge. Arrow keys move (direction aware).
 * `variant` solid: a slim squarer bar whose selected segment is navy; names keep one line, and a bar
 * wider than its place slides sideways with the selected segment kept in view.
 * `block` stretches it to full width; size md 36px or sm 28px. An icon-only segment needs `aria-label`.
 */
function ToggleGroup({
  className,
  value,
  defaultValue,
  onValueChange,
  block,
  size = "md",
  variant = "outline",
  ...props
}: Omit<
  React.ComponentProps<typeof ToggleGroupPrimitive.Root>,
  "type" | "value" | "defaultValue" | "onValueChange"
> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  block?: boolean;
  size?: "sm" | "md";
  variant?: "outline" | "solid";
}) {
  const [inner, setInner] = React.useState(defaultValue ?? "");
  const current = value ?? inner;
  const root = React.useRef<HTMLDivElement>(null);
  // Scrolls only the bar, never the page
  React.useEffect(() => {
    const el = root.current;
    const on = el?.querySelector<HTMLElement>('[data-state="on"]');
    if (!el || !on || el.scrollWidth <= el.clientWidth) return;
    const bar = el.getBoundingClientRect();
    const seg = on.getBoundingClientRect();
    el.scrollBy({ left: seg.left + seg.width / 2 - (bar.left + bar.width / 2) });
  }, [current]);
  return (
    <ToggleGroupPrimitive.Root
      ref={root}
      data-slot="toggle-group"
      data-size={size}
      data-variant={variant}
      type="single"
      value={current}
      onValueChange={(v) => {
        if (!v) return;
        setInner(v);
        onValueChange?.(v);
      }}
      loop
      className={cn(
        "group/seg relative inline-flex max-w-full gap-0.5 rounded-full bg-[#edf2f9] p-1 shadow-[inset_0_0_0_1px_#dfe6f0] dark:bg-sunken dark:shadow-[inset_0_0_0_1px_var(--border-subtle)]",
        variant === "solid" &&
          "overflow-x-auto overscroll-x-contain scroll-smooth rounded-[14px] shadow-none [scrollbar-width:none] dark:shadow-none [&::-webkit-scrollbar]:hidden",
        block && "flex w-full",
        className,
      )}
      {...props}
    />
  );
}

function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        "inline-flex h-9 min-w-0 flex-[1_1_0] cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap text-fg-body outline-none transition-[color,background-color,box-shadow] duration-(--duration-fast) [&>svg]:size-[18px] [&>svg]:flex-none [&>svg]:stroke-[1.75]",
        "group-data-[size=sm]/seg:h-7 group-data-[size=sm]/seg:px-3 group-data-[size=sm]/seg:text-[14px]",
        "has-[>svg:only-child]:w-11 has-[>svg:only-child]:flex-none has-[>svg:only-child]:px-0 group-data-[size=sm]/seg:has-[>svg:only-child]:w-9",
        "not-disabled:not-data-[state=on]:hover:bg-[rgb(11_31_61/0.05)] not-disabled:not-data-[state=on]:hover:text-fg-strong dark:not-disabled:not-data-[state=on]:hover:bg-hover",
        "data-[state=on]:bg-surface data-[state=on]:text-accent-text data-[state=on]:shadow-[inset_0_0_0_1.5px_var(--accent-solid),0_1px_2px_rgb(11_31_61/0.08)] dark:data-[state=on]:bg-raised",
        "group-data-[variant=solid]/seg:h-auto group-data-[variant=solid]/seg:min-h-11 group-data-[variant=solid]/seg:rounded-[11px] group-data-[variant=solid]/seg:px-2 group-data-[variant=solid]/seg:min-w-max group-data-[variant=solid]/seg:font-bold",
        "group-data-[variant=solid]/seg:data-[state=on]:bg-navy group-data-[variant=solid]/seg:data-[state=on]:text-white group-data-[variant=solid]/seg:data-[state=on]:shadow-none dark:group-data-[variant=solid]/seg:data-[state=on]:bg-fg-strong dark:group-data-[variant=solid]/seg:data-[state=on]:text-page",
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:text-fg-disabled",
        className,
      )}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
