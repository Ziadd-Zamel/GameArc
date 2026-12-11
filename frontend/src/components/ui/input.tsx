import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";
import * as React from "react";

const inputVariants = cva(
  [
    "w-full min-w-0 border outline-none transition-[border-color,box-shadow,background-color] duration-150 bg-surface-neutral border-border-default text-strong",
    "hover:border-border-weaker focus:border-primary-500 focus:bg-surface-raised focus:shadow-[inset_0_0_0_1px_var(--color-primary-500)] focus-visible:outline-none",
    "aria-invalid:border-error aria-invalid:focus:shadow-[inset_0_0_0_1px_var(--text-error)]",
    "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-border-default",
  ],
  {
    variants: {
      inputSize: {
        default: "h-12 px-5 py-2 max-sm:text-base",
        lg: "h-10 px-4 py-2 max-sm:text-base",
        md: "h-8 px-3 py-1 text-sm",
        sm: "h-6 px-2.5 py-1 text-xs",
        dashboard:
          "h-10 px-3 py-2 text-sm rounded-sm! max-sm:text-base disabled:text-strong! disabled:opacity-100!",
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

const iconSlot = "pointer-events-none absolute flex items-center justify-center text-muted-text";

/** Icons use logical sides (start/end), so they flip correctly in Arabic (RTL). */
function Input({
  className,
  type,
  inputSize = "default",
  radius = "full",
  startIcon,
  endIcon,
  dir,
  ...props
}: React.ComponentProps<"input"> &
  VariantProps<typeof inputVariants> & {
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
  }) {
  const size = inputSize ?? "default";
  const r = radius ?? "full";

  return (
    <div className={wrapperVariants({ inputSize: size })} dir={dir}>
      {startIcon && <span className={cn(iconSlot, "start-4", iconSizeMap[size])}>{startIcon}</span>}
      <input
        type={type}
        dir={dir}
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
