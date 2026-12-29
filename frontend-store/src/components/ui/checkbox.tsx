"use client";

import * as React from "react";
import { cn } from "cn";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { CheckIcon, MinusIcon } from "lucide-react";

/*
 * GameArc checkbox: the shadcn/ui Checkbox restyled to the old kit. A 20px rounded square (6px corners),
 * royal when checked, a dash when indeterminate, a red edge when invalid. A 40px invisible hit area
 * surrounds it. Hover also shows when the pointer is on its row (a Field around it).
 * variant="soft" is for long lists of filters: 18px, a thin light edge with a small shadow instead of the grey ring.
 * Consent and marketing boxes must start unchecked in real flows.
 */
function Checkbox({
  className,
  force,
  variant = "default",
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  force?: "hover" | "focus";
  variant?: "default" | "soft";
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-force={force}
      className={cn(
        "peer group/check relative mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-[6px] bg-surface text-white shadow-[inset_0_0_0_1.5px_var(--border-control)] outline-none",
        "transition-[background-color,box-shadow] duration-(--duration-fast) before:absolute before:-inset-2.5 before:rounded-full",
        "not-disabled:hover:bg-hover not-disabled:hover:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)] group-hover/field:not-disabled:bg-hover group-hover/field:not-disabled:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)] data-[force=hover]:bg-hover data-[force=hover]:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)]",
        "data-[state=checked]:bg-accent-solid! data-[state=checked]:shadow-none! data-[state=indeterminate]:bg-accent-solid! data-[state=indeterminate]:shadow-none!",
        "not-disabled:hover:data-[state=checked]:bg-accent-solid-hover! group-hover/field:not-disabled:data-[state=checked]:bg-accent-solid-hover! data-[force=hover]:data-[state=checked]:bg-accent-solid-hover!",
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-2 data-[force=focus]:outline-focus-ring",
        "aria-invalid:not-data-[state=checked]:shadow-[inset_0_0_0_2px_var(--danger)]",
        "disabled:cursor-not-allowed disabled:bg-control-disabled! disabled:shadow-[inset_0_0_0_1.5px_var(--control-disabled-edge)]! disabled:data-[state=checked]:bg-control-disabled-on! disabled:data-[state=checked]:shadow-none! disabled:data-[state=indeterminate]:bg-control-disabled-on! disabled:data-[state=indeterminate]:shadow-none! dark:disabled:data-[state=checked]:text-fg-disabled",
        variant === "soft" &&
          "mt-0 size-4.5 shadow-[inset_0_0_0_1px_var(--field-edge-hover),0_1px_2px_rgb(11_31_61/0.08)] group-hover/field:not-disabled:shadow-[inset_0_0_0_1px_var(--accent-solid),0_0_0_3px_color-mix(in_srgb,var(--accent-solid)_14%,transparent)] not-disabled:hover:shadow-[inset_0_0_0_1px_var(--accent-solid),0_0_0_3px_color-mix(in_srgb,var(--accent-solid)_14%,transparent)] [&_svg]:size-3",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-items-center [&>svg]:size-3.5 [&>svg]:stroke-3"
      >
        {props.checked === "indeterminate" ? <MinusIcon aria-hidden /> : <CheckIcon aria-hidden />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
