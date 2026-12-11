import { cva, type VariantProps } from "class-variance-authority";
import { CircleCheck, Info, OctagonX, TriangleAlert } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils/cn";

/*
 * Inline alert for messages that belong to a page or section (payment pending, low balance,
 * an expired code). Soft tinted card, icon in a white tile, title, text, optional action.
 * Passing feedback after an action goes to toasts instead.
 */
const alertVariants = cva(
  "flex items-start gap-3.5 rounded-xl p-4 text-start",
  {
    variants: {
      variant: {
        info: "bg-brand-primary-weakest [--alert-fg:var(--text-brand-primary)]",
        success: "bg-success-weakest [--alert-fg:var(--text-success)]",
        warning: "bg-warning-weakest [--alert-fg:var(--text-warning)]",
        error: "bg-red-weakest [--alert-fg:var(--text-error)]",
      },
    },
    defaultVariants: { variant: "info" },
  },
);

const icons = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: OctagonX,
};

function Alert({
  className,
  variant = "info",
  title,
  children,
  action,
  icon,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> &
  VariantProps<typeof alertVariants> & {
    title?: React.ReactNode;
    action?: React.ReactNode;
    icon?: React.ReactNode;
  }) {
  const Icon = icons[variant ?? "info"];
  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-raised text-(--alert-fg) shadow-xs [&_svg]:size-[18px]">
        {icon ?? <Icon />}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        {title ? (
          <p className="text-sm leading-5 font-semibold text-strong">{title}</p>
        ) : null}
        {children ? (
          <div className="mt-0.5 text-[13px] leading-5 text-weak">
            {children}
          </div>
        ) : null}
      </div>
      {action ? <div className="shrink-0 self-center">{action}</div> : null}
    </div>
  );
}

export { Alert, alertVariants };
