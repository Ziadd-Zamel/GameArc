import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils/cn";

const textareaVariants = cva(
  [
    "w-full min-w-0 border outline-none transition-[border-color,box-shadow,background-color] duration-150 bg-surface-neutral border-border-default text-strong",
    "hover:border-border-weaker focus:border-primary-500 focus:bg-surface-raised focus:shadow-[inset_0_0_0_1px_var(--color-primary-500)] focus-visible:outline-none",
    "aria-invalid:border-error aria-invalid:focus:shadow-[inset_0_0_0_1px_var(--text-error)]",
    "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-border-default",
    "resize-y",
  ],
  {
    variants: {
      textareaSize: {
        default: [
          "min-h-28 rounded-lg px-4 py-3 text-base md:text-sm",
        ],
        dashboard: [
          "min-h-40 rounded-sm px-3 py-2 text-sm max-sm:text-base",
          "disabled:text-strong! disabled:opacity-100!",
        ],
      },
    },
    defaultVariants: {
      textareaSize: "default",
    },
  },
);

function Textarea({
  className,
  textareaSize = "default",
  ...props
}: React.ComponentProps<"textarea"> &
  VariantProps<typeof textareaVariants>) {
  return (
    <textarea
      data-slot="textarea"
      data-size={textareaSize}
      className={cn(textareaVariants({ textareaSize }), className)}
      {...props}
    />
  );
}

export { Textarea, textareaVariants };
