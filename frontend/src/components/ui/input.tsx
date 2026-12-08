import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";
import * as React from "react";

const inputVariants = cva(
  [
    "w-full min-w-0 border-1 outline-none transition-all duration-300 border-border-default text-strong",
    "bg-[var(--bg-surface-neutral)] dark:bg-[var(--bg-neutral-weakest)]",
    "focus:border-primary-500 dark:focus:border-primary-400 focus:outline-none focus:ring-0",
    "aria-invalid:border-[#FCA5A5] aria-invalid:bg-[var(--bg-surface-neutral)]",
    "dark:aria-invalid:border-error dark:aria-invalid:bg-[var(--bg-surface-neutral)]",
    "disabled:bg-[var(--bg-neutral-weakest)] disabled:border-transparent disabled:opacity-50",
    "dark:disabled:bg-[var(--bg-neutral-weakest)] dark:disabled:border-transparent",
  ],
  {
    variants: {
      inputSize: {
        default: "h-12 px-6 py-2",
        lg: "h-10 px-6 py-2",
        md: "h-8 px-4 py-1",
        sm: "h-6 px-4 py-1",
        dashboard:
          "h-10 p-2 bg-[var(--bg-surface-neutral)] dark:bg-[var(--bg-surface-neutral)] text-sm rounded-sm! focus:ring-1 focus:ring-brand-primary disabled:!bg-[var(--bg-surface-neutral)] disabled:dark:!bg-[var(--bg-surface-neutral)] disabled:!text-strong disabled:!border-border-default disabled:focus:ring-0 disabled:!opacity-100",
      },
      radius: {
        full: "rounded-full",
        lg: "rounded-lg",
        md: "rounded-md",
        sm: "rounded-sm",
      },
    },
    defaultVariants: {
      inputSize: "default",
      radius: "full",
    },
  },
);

const wrapperVariants = cva("relative flex items-center w-full", {
  variants: {
    inputSize: {
      default: "h-12",
      lg: "h-10",
      md: "h-8",
      sm: "h-6",
      dashboard: "h-10",
    },
  },
  defaultVariants: {
    inputSize: "default",
  },
});

const iconSizeMap = {
  default: "w-5 h-5",
  lg: "w-4 h-4",
  md: "w-4 h-4",
  sm: "w-3 h-3",
  dashboard: "w-3 h-3",
} as const;

const iconPaddingMap = {
  start: { default: "ps-12", lg: "ps-10", md: "ps-8", sm: "ps-7", dashboard: "ps-11" },
  end: { default: "pe-12", lg: "pe-10", md: "pe-8", sm: "pe-7", dashboard: "pe-11" },
} as const;

const iconSlot = "pointer-events-none absolute flex items-center justify-center text-weakest";

/** Icons use logical sides (start/end), so they flip correctly in Arabic (RTL). */
function Input({
  className,
  type,
  inputSize = "default",
  radius = "full",
  startIcon,
  endIcon,
  ...props
}: React.ComponentProps<"input"> &
  VariantProps<typeof inputVariants> & {
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
  }) {
  const size = inputSize ?? "default";
  const r = radius ?? "full";

  return (
    <div className={wrapperVariants({ inputSize: size })}>
      {startIcon && <span className={cn(iconSlot, "start-4", iconSizeMap[size])}>{startIcon}</span>}
      <input
        type={type}
        data-slot="input"
        data-size={size}
        className={cn(
          inputVariants({ inputSize: size, radius: r }),
          startIcon && iconPaddingMap.start[size],
          endIcon && iconPaddingMap.end[size],
          className,
        )}
        {...props}
      />
      {endIcon && <span className={cn(iconSlot, "end-4", iconSizeMap[size])}>{endIcon}</span>}
    </div>
  );
}

export { Input, inputVariants };
