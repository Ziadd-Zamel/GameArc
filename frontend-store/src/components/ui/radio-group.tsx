"use client";

import * as React from "react";
import { cn } from "cn";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

/*
 * GameArc radio: the shadcn/ui RadioGroup restyled to the old kit. A 20px circle; selected is a royal
 * disc with an 8px white dot. Arrow keys move and select (direction aware). Groups stack with 12px gaps;
 * `orientation="horizontal"` wraps them in a row.
 * variant="card": the whole card is the target, for choices that carry more (icon, description, value).
 */
function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn(
        "flex flex-col gap-3 data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:flex-wrap data-[orientation=horizontal]:gap-x-7",
        className,
      )}
      {...props}
    />
  );
}

type ItemProps = React.ComponentProps<typeof RadioGroupPrimitive.Item> & { force?: "hover" | "focus" };

/** The 20px circle. */
function RadioDot({ className, force, variant, ...props }: ItemProps & { variant?: "default" }) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      data-variant={variant}
      data-force={force}
      className={cn(
        "peer relative mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-full bg-surface shadow-[inset_0_0_0_1.5px_var(--border-control)] outline-none",
        "transition-[background-color,box-shadow] duration-(--duration-fast) before:absolute before:-inset-2.5 before:rounded-full",
        "not-disabled:not-data-[state=checked]:hover:bg-hover not-disabled:not-data-[state=checked]:hover:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)] group-hover/field:not-disabled:not-data-[state=checked]:bg-hover group-hover/field:not-disabled:not-data-[state=checked]:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)] group-hover/rcard:not-disabled:not-data-[state=checked]:bg-hover group-hover/rcard:not-disabled:not-data-[state=checked]:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)] data-[force=hover]:not-data-[state=checked]:bg-hover data-[force=hover]:not-data-[state=checked]:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)]",
        "data-[state=checked]:bg-accent-solid data-[state=checked]:shadow-none",
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-2 data-[force=focus]:outline-focus-ring",
        "aria-invalid:not-data-[state=checked]:shadow-[inset_0_0_0_2px_var(--danger)]",
        "disabled:cursor-not-allowed disabled:bg-control-disabled disabled:shadow-[inset_0_0_0_1.5px_var(--control-disabled-edge)] disabled:data-[state=checked]:bg-control-disabled-on disabled:data-[state=checked]:shadow-none",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-2 rounded-full bg-white dark:in-disabled:bg-fg-disabled"
      />
    </RadioGroupPrimitive.Item>
  );
}

type CardProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** A value at the end (an amount). */
  trailing?: React.ReactNode;
  /** Why it is unavailable, in words (shown when disabled). */
  reason?: React.ReactNode;
};

/**
 * A radio as a card: icon, title, description and a trailing value. Selection is a royal edge on a soft
 * royal tint plus the filled radio; keyboard focus outlines the whole card.
 */
function RadioCardItem({
  value,
  title,
  description,
  icon,
  trailing,
  reason,
  disabled,
  force,
  id,
  className,
}: Omit<ItemProps, "title"> & CardProps) {
  const autoId = React.useId();
  const itemId = id ?? autoId;
  return (
    <label
      htmlFor={itemId}
      data-slot="radio-card"
      data-force={force}
      data-disabled={disabled || undefined}
      className={cn(
        "group/rcard relative flex cursor-pointer items-start gap-3 rounded-[16px] bg-surface px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--card-edge)] transition-[background-color,box-shadow] duration-(--duration-fast)",
        "hover:not-data-disabled:not-has-data-[state=checked]:shadow-[inset_0_0_0_1px_var(--border-control)] data-[force=hover]:not-has-data-[state=checked]:shadow-[inset_0_0_0_1px_var(--border-control)]",
        "has-data-[state=checked]:bg-accent-subtle has-data-[state=checked]:shadow-[inset_0_0_0_1.5px_var(--accent-solid)]",
        "has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-2 data-[force=focus]:outline-focus-ring",
        "data-disabled:cursor-not-allowed data-disabled:bg-[#f6f8fb] dark:data-disabled:bg-sunken",
        className,
      )}
    >
      {icon ? (
        <span className="-my-1.5 flex-none group-has-data-[state=checked]/rcard:*:data-[slot=icon-box]:bg-surface">
          {icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] leading-6 font-semibold text-fg-strong group-data-disabled/rcard:text-[#6b778a] dark:group-data-disabled/rcard:text-fg-muted">
          {title}
        </span>
        {description ? (
          <span className="text-[14px] leading-[1.55] text-fg-muted group-data-disabled/rcard:text-[#6b778a]">
            {description}
          </span>
        ) : null}
        {disabled && reason ? (
          <span className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-fg-body [&>svg]:size-4 [&>svg]:flex-none">
            {reason}
          </span>
        ) : null}
      </span>
      {trailing ? (
        <span className="flex-none text-[15px] leading-6 font-bold text-fg-strong tabular-nums group-data-disabled/rcard:text-[#6b778a]">
          {trailing}
        </span>
      ) : null}
      <RadioDot id={itemId} value={value} disabled={disabled} className="focus-visible:outline-none" />
    </label>
  );
}

/**
 * One choice. variant="default" is the bare circle (pair it with a Label); variant="card" is the whole
 * card as the target, with title, description, icon, trailing value and an unavailable reason.
 */
function RadioGroupItem(
  props: (ItemProps & { variant?: "default" }) | (Omit<ItemProps, "title"> & CardProps & { variant: "card" }),
) {
  return props.variant === "card" ? <RadioCardItem {...props} /> : <RadioDot {...props} />;
}

export { RadioGroup, RadioGroupItem };
