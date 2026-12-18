import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/*
 * GameArc icon box: a rounded-square (or round) tile holding one icon. Decorative unless given a `label`.
 * Tones: royal (default), lime, teal, neutral, warning, error, navy. Sizes: sm 32, md 44, lg 56, xl 72 (round).
 */
const iconBoxVariants = cva("grid flex-none place-items-center [&_svg]:stroke-[1.75]", {
  variants: {
    tone: {
      royal: "bg-accent-subtle text-accent-solid",
      lime: "bg-lime-subtle text-lime-text",
      teal: "bg-success-subtle text-success-text",
      neutral: "bg-control-disabled text-fg-strong",
      warning: "bg-warning-subtle text-warning-text",
      error: "bg-danger-subtle text-danger-text",
      navy: "bg-navy text-lime dark:bg-lime dark:text-navy",
    },
    size: {
      sm: "size-8 rounded-[10px] [&_svg]:size-4",
      md: "size-11 rounded-[14px] [&_svg]:size-5",
      lg: "size-14 rounded-[18px] [&_svg]:size-6",
      xl: "size-[72px] rounded-full [&_svg]:size-[30px]",
    },
    round: { true: "rounded-full" },
  },
  defaultVariants: { tone: "royal", size: "md" },
});

function IconBox({
  tone,
  size,
  round,
  label,
  className,
  children,
}: VariantProps<typeof iconBoxVariants> & { label?: string; className?: string; children: React.ReactNode }) {
  return (
    <span
      data-slot="icon-box"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(iconBoxVariants({ tone, size, round }), className)}
    >
      {children}
    </span>
  );
}

export { IconBox, iconBoxVariants };
