import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils/cn";

const textareaVariants = cva(
  [
    "w-full min-w-0 border-1 outline-none transition-all duration-300 resize-y",
    "border-border-default text-strong",
    "focus:border-primary-500 dark:focus:border-primary-400 focus:outline-none focus:ring-0",
    "aria-invalid:border-[#FCA5A5] aria-invalid:bg-[var(--bg-surface-neutral)]",
    "dark:aria-invalid:border-error dark:aria-invalid:bg-[var(--bg-surface-neutral)]",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      textareaSize: {
        default: [
          "min-h-28 rounded-2xl border-2 px-4 py-3 text-base shadow-sm md:text-sm",
          "border-slate-200 bg-slate-50/50 text-slate-700 placeholder-slate-400",
          "hover:border-slate-300 hover:shadow-md",
          "focus:border-blue-500 focus:bg-white",
          "dark:border-gray-600 dark:bg-gray-700/50 dark:text-gray-200 dark:placeholder-gray-400",
          "dark:hover:border-gray-500 dark:focus:border-blue-400 dark:focus:bg-gray-700",
        ],
        dashboard: [
          "min-h-40 rounded-sm p-2 text-sm bg-[var(--bg-surface-neutral)] dark:bg-[var(--bg-surface-neutral)]",
          "focus:ring-1 focus:ring-brand-primary",
          "disabled:!bg-[var(--bg-surface-neutral)] disabled:dark:!bg-[var(--bg-surface-neutral)] disabled:!text-strong",
          "disabled:!border-border-default disabled:focus:ring-0 disabled:!opacity-100",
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
