import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/*
 * GameArc spinner: the shadcn/ui Spinner as the old kit's ring (a circle with one open quarter).
 * Sizes sm 16, md 20, lg 28, xl 40. Inherits the text colour; `tone="royal"` makes it royal.
 * Give it a `label` when it stands alone; inside a labelled control it is decorative.
 * InlineLoading: a spinner and a short message, announced politely.
 */
const spinnerVariants = cva(
  "inline-block flex-none animate-spin rounded-full border-2 border-current border-e-transparent [animation-duration:0.7s] motion-reduce:[animation-duration:1.6s]",
  {
    variants: {
      size: {
        sm: "size-4",
        md: "size-5",
        lg: "size-7 border-3",
        xl: "size-10 border-[3.5px]",
      },
      tone: { current: "", royal: "text-accent-solid" },
    },
    defaultVariants: { size: "md", tone: "current" },
  },
);

function Spinner({
  className,
  size,
  tone,
  label,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof spinnerVariants> & { label?: string }) {
  return (
    <span
      data-slot="spinner"
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(spinnerVariants({ size, tone }), className)}
      {...props}
    />
  );
}

function InlineLoading({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      role="status"
      className={cn("inline-flex items-center gap-2 text-[14px] font-medium text-fg-body", className)}
    >
      <Spinner size="sm" tone="royal" />
      {children}
    </span>
  );
}

export { InlineLoading, Spinner, spinnerVariants };
