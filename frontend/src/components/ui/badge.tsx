import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils/cn";
export type BadgeVariant =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral"
  | "pink";

const badgeVariants = cva(
  "inline-flex items-center justify-center text-white w-fit whitespace-nowrap py-1 px-2.5 h-6 font-medium text-xs gap-1 transition-colors",
  {
    variants: {
      variant: {
        primary: "",
        secondary: "",
        success: "",
        warning: "",
        error: "",
        info: "",
        neutral: "",
        pink: "",
      },
      tone: {
        solid: "",
        subtle: "",
      },
      shape: {
        pill: "rounded-full",
        rounded: "rounded-md",
      },
    },
    compoundVariants: [
      // primary
      { variant: "primary", tone: "solid", class: "bg-primary-500" },
      {
        variant: "primary",
        tone: "subtle",
        class: "bg-brand-primary-weakest text-brand-primary",
      },
      // secondary
      { variant: "secondary", tone: "solid", class: "bg-cta text-on-cta" },
      {
        variant: "secondary",
        tone: "subtle",
        class: "bg-brand-secondary-weakest text-brand-secondary",
      },
      // success
      { variant: "success", tone: "solid", class: "bg-success-strong text-[#04201c]" },
      {
        variant: "success",
        tone: "subtle",
        class: "bg-success-weakest text-success",
      },
      // warning
      { variant: "warning", tone: "solid", class: "bg-warning-strong text-[#2b1a00]" },
      {
        variant: "warning",
        tone: "subtle",
        class: "bg-warning-weakest text-warning",
      },
      // error
      { variant: "error", tone: "solid", class: "bg-danger text-on-danger" },
      {
        variant: "error",
        tone: "subtle",
        class: "bg-red-weakest text-error",
      },
      // info
      { variant: "info", tone: "solid", class: "bg-primary-500" },
      { variant: "info", tone: "subtle", class: "bg-info-weakest text-info" },
      // neutral
      { variant: "neutral", tone: "solid", class: "bg-solid text-on-solid" },
      {
        variant: "neutral",
        tone: "subtle",
        class: "bg-neutral-weakest text-weaker",
      },
      // pink
      { variant: "pink", tone: "solid", class: "bg-[#be185d]" },
      {
        variant: "pink",
        tone: "subtle",
        class: "bg-[#FCE7F3] text-[#9d174d] dark:bg-[#3a1428] dark:text-[#f9a8d4]",
      },
    ],
    defaultVariants: {
      variant: "primary",
      tone: "solid",
      shape: "pill",
    },
  },
);

function Badge({
  className,
  variant,
  tone,
  shape,
  asChild = false,
  leftIcon,
  rightIcon,
  children,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
  }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant, tone, shape }), className)}
      {...props}
    >
      {leftIcon && (
        <span className="inline-flex shrink-0 items-center [&>svg]:size-3">{leftIcon}</span>
      )}
      {children}
      {rightIcon && (
        <span className="inline-flex shrink-0 items-center [&>svg]:size-3">{rightIcon}</span>
      )}
    </Comp>
  );
}

export { Badge, badgeVariants };
