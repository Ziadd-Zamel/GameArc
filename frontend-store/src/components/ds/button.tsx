"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost" | "text" | "danger" | "danger-subtle";
export type ButtonSize = "sm" | "md" | "lg";
/** Review-only: shows a state without interacting (hover, pressed, focus). */
export type ForcedState = "hover" | "pressed" | "focus";

type Props = Omit<ComponentProps<"button">, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icon before the label (start side). */
  icon?: ReactNode;
  /** Icon after the label (end side). Use a directional icon only when the action moves forward. */
  trailing?: ReactNode;
  loading?: boolean;
  block?: boolean;
  force?: ForcedState;
  children: ReactNode;
};

export function Button({ variant = "primary", size = "md", icon, trailing, loading, block, force, children, className, disabled, type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      className={cn("ds-btn", className)}
      data-variant={variant}
      data-size={size === "md" ? undefined : size}
      data-block={block || undefined}
      data-force={force}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      {...props}
    >
      {icon}
      <span className="ds-btn__label">{children}</span>
      {trailing}
      {loading ? <span className="ds-spinner" aria-hidden="true" /> : null}
    </button>
  );
}

/** Icon-only button. The label is required: it becomes the accessible name and the tooltip. */
export function IconButton({
  label,
  variant = "ghost",
  size = "md",
  force,
  children,
  className,
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "children"> & { label: string; variant?: "ghost" | "outline" | "secondary" | "primary"; size?: ButtonSize; force?: ForcedState; children: ReactNode }) {
  return (
    <button type={type} className={cn("ds-btn", className)} data-variant={variant} data-size={size === "md" ? undefined : size} data-icon-only data-force={force} aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}
