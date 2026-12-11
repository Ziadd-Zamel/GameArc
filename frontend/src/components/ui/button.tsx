import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils/cn";

/**
 * GameArc design system, Button:
 * default = the one main action per view (lime, navy label) · secondary = solid navy · outline / ghost for the rest.
 * Disabled keeps its shape and fades; focus shows one ring for keyboard users.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full font-semibold cursor-pointer select-none transition-[background-color,border-color,color] duration-150 border border-transparent [&_svg]:shrink-0 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-cta text-on-cta hover:bg-cta-hover active:bg-cta-pressed",
        secondary: "bg-primary-500 text-white hover:bg-primary-600",
        outline: "border-border-default bg-transparent text-strong hover:bg-surface-neutral",
        ghost: "bg-transparent text-weak hover:bg-surface-neutral hover:text-strong",
        danger: "bg-danger text-on-danger hover:bg-danger-hover",
        "brand-soft": "bg-brand-primary-weakest text-brand-primary hover:bg-brand-primary-weaker",
        "danger-soft": "bg-red-weakest text-error hover:bg-red-weak/40",
        link: "h-auto! p-0! text-brand-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-6 gap-2 text-base",
        lg: "h-10 px-5 gap-2 text-sm",
        md: "h-8 px-3.5 gap-1.5 text-sm",
        sm: "h-7 px-2.5 gap-1 text-xs",
        icon: "size-12",
        "icon-lg": "size-10",
        "icon-md": "size-9",
        "icon-sm": "size-7",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
