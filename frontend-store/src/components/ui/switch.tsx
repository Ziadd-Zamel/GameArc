"use client";

import * as React from "react";
import { cn } from "cn";
import { Switch as SwitchPrimitive } from "radix-ui";

/*
 * GameArc switch: the shadcn/ui Switch restyled to the old kit. A 44×24 pill track with a 20px white
 * thumb. "On" is royal and moves the thumb toward the end of the reading direction (left in Arabic).
 * `loading` shows a spinner in the thumb and marks it busy while a setting saves.
 * For settings that apply at once; never for consent.
 */
function Switch({
  className,
  loading = false,
  force,
  disabled,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & { loading?: boolean; force?: "hover" | "focus" }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-force={force}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(
        "peer group/switch relative h-6 w-11 shrink-0 cursor-pointer rounded-full outline-none transition-colors duration-(--duration-base) before:absolute before:-inset-x-1 before:-inset-y-2.5",
        "bg-switch-off not-disabled:hover:bg-switch-off-hover group-hover/field:not-disabled:bg-switch-off-hover data-[force=hover]:bg-switch-off-hover",
        "data-[state=checked]:bg-accent-solid! not-disabled:hover:data-[state=checked]:bg-accent-solid-hover! group-hover/field:not-disabled:data-[state=checked]:bg-accent-solid-hover! data-[force=hover]:data-[state=checked]:bg-accent-solid-hover!",
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-2 data-[force=focus]:outline-focus-ring",
        "disabled:cursor-not-allowed disabled:bg-switch-disabled! disabled:data-[state=checked]:bg-control-disabled-on! aria-busy:cursor-progress aria-busy:bg-switch-off! aria-busy:data-[state=checked]:bg-accent-solid!",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none absolute start-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-white shadow-[0_1px_2px_rgb(11_31_61/0.25)] transition-[translate] duration-(--duration-base) ease-[cubic-bezier(0.2,0.8,0.2,1)] group-disabled/switch:shadow-none group-aria-busy/switch:shadow-[0_1px_2px_rgb(11_31_61/0.25)] data-[state=checked]:translate-x-5 rtl:data-[state=checked]:-translate-x-5"
      >
        {loading ? (
          <span className="size-3 animate-spin rounded-full border-2 border-[rgb(46_111_214/0.25)] border-t-royal" />
        ) : null}
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  );
}

export { Switch };
