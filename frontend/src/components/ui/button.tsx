import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils/cn";

/**
 * Brand rule (guidelines 08): the CTA is lime with navy text in both modes.
 * Royal blue is the secondary action colour; ghost is for toolbars and icons.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full font-semibold cursor-pointer transition-colors duration-200 outline-none border border-transparent [&_svg]:shrink-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-secondary-500 text-on-cta hover:bg-secondary-400 active:bg-secondary-600",
        secondary: "bg-primary-500 text-white hover:bg-primary-400 active:bg-primary-600",
        outline: "border-border-default bg-transparent text-strong hover:bg-surface-neutral",
        ghost:
          "border-border-default bg-surface-neutral text-weak hover:bg-brand-primary-weakest hover:text-brand-primary",
        danger: "bg-red-strong text-white hover:opacity-90",
        "brand-soft": "bg-brand-primary-weakest text-brand-primary hover:bg-brand-primary-weaker",
        "danger-soft": "bg-red-weakest text-error hover:bg-red-weak/40",
        link: "h-auto! p-0! text-brand-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-6 gap-3 text-base",
        lg: "h-10 px-5 gap-2 text-sm",
        md: "h-8 px-3 gap-2 text-sm",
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
