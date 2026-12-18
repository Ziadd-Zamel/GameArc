"use client";

import * as React from "react";
import { cn } from "cn";
import { Progress as ProgressPrimitive } from "radix-ui";

/*
 * GameArc progress bar: the shadcn/ui Progress restyled to the old kit. An 8px rounded track; the bar
 * is royal (or a lime gradient with `tone="lime"`). With a `value` it is determinate; without one it is
 * indeterminate (a sliding segment, a calm static bar with reduced motion). The track keeps its height
 * either way. `label` (and an optional `valueText`, like "60%") sit above it.
 */
function Progress({
  className,
  value,
  label,
  valueText,
  tone = "royal",
  ...props
}: Omit<React.ComponentProps<typeof ProgressPrimitive.Root>, "value"> & {
  value?: number;
  label?: React.ReactNode;
  valueText?: string;
  tone?: "royal" | "lime";
}) {
  const indeterminate = value === undefined;
  const bar = (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={indeterminate ? null : value}
      aria-label={typeof label === "string" ? label : undefined}
      aria-valuetext={valueText}
      aria-busy={indeterminate || undefined}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-[#e3e9f1] dark:bg-pressed",
        !label && className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "absolute inset-y-0 start-0 rounded-full transition-[width] duration-(--duration-slow) ease-out",
          tone === "lime" ? "bg-[linear-gradient(90deg,#a9da2c,var(--color-lime))]" : "bg-accent-solid",
          indeterminate &&
            "w-2/5 animate-indeterminate rtl:[--flip:-1] motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-35",
        )}
        style={indeterminate ? undefined : { width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </ProgressPrimitive.Root>
  );
  if (!label) return bar;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex justify-between gap-3 text-[14px] font-semibold text-fg-strong">
        <span>{label}</span>
        {valueText ? <span className="text-fg-muted tabular-nums">{valueText}</span> : null}
      </div>
      {bar}
    </div>
  );
}

export { Progress };
