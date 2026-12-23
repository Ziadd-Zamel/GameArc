import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  InfoIcon,
  MessageSquareIcon,
  XCircleIcon,
  XIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/*
 * GameArc alert: the shadcn/ui Alert restyled to the old kit's inline alert. A 16px-rounded tinted box
 * with a 20px icon, a bold title, an optional description, actions under the text (never squeezed
 * beside it) and an optional dismiss button.
 * size sm: a slim note between form fields (13px text). Tones: info, success, warning, error, neutral, loading (spinner). Errors are announced at once
 * (role="alert"); the others are polite. Write only what the app knows: never claim a payment, refund
 * or order outcome the application state hasn't confirmed.
 */
const alertVariants = cva(
  "relative grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 rounded-[16px] bg-(--tone-bg) px-[18px] py-4 text-fg-strong shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--tone)_22%,transparent)]",
  {
    variants: {
      tone: {
        info: "[--tone-bg:var(--accent-subtle)] [--tone:var(--accent-solid)]",
        success: "[--tone-bg:var(--success-subtle)] [--tone:var(--color-teal)]",
        warning: "[--tone-bg:var(--warning-subtle)] [--tone:#f5a524]",
        error: "[--tone-bg:var(--danger-subtle)] [--tone:var(--danger)]",
        neutral:
          "[--tone-bg:#f3f5f9] [--tone:#5a6780] dark:[--tone-bg:var(--bg-hover)] dark:[--tone:var(--text-muted)]",
        loading: "[--tone-bg:#f3f5f9] [--tone:var(--accent-solid)] dark:[--tone-bg:var(--bg-hover)]",
      },
      size: {
        default: "",
        sm: "gap-x-2 rounded-[12px] px-3 py-2.5 [&_[data-slot=alert-icon]]:h-5 [&_[data-slot=alert-icon]]:w-4 [&_[data-slot=alert-icon]>svg]:size-4 [&_[data-slot=alert-title]]:text-[13px] [&_[data-slot=alert-title]]:leading-5 [&_[data-slot=alert-title]]:font-semibold",
      },
    },
    defaultVariants: { tone: "info", size: "default" },
  },
);

const ICONS = {
  info: InfoIcon,
  success: CheckCircle2Icon,
  warning: AlertTriangleIcon,
  error: XCircleIcon,
  neutral: MessageSquareIcon,
} as const;

type AlertProps = Omit<React.ComponentProps<"div">, "title"> &
  VariantProps<typeof alertVariants> & {
    title: React.ReactNode;
    /** Hide the tone icon. */
    noIcon?: boolean;
    /** Buttons, shown under the text. */
    actions?: React.ReactNode;
    onDismiss?: () => void;
    dismissLabel?: string;
  };

function Alert({
  className,
  tone = "info",
  size,
  title,
  noIcon,
  actions,
  onDismiss,
  dismissLabel,
  children,
  ...props
}: AlertProps) {
  const t = tone ?? "info";
  const Icon = t === "loading" ? null : ICONS[t];
  return (
    <div
      data-slot="alert"
      role={t === "error" ? "alert" : "status"}
      aria-busy={t === "loading" || undefined}
      className={cn(alertVariants({ tone, size }), className)}
      {...props}
    >
      {noIcon ? null : (
        <span
          data-slot="alert-icon"
          className="col-start-1 grid h-6 w-5 place-items-center text-(--tone) [&>svg]:size-5 [&>svg]:stroke-2"
        >
          {Icon ? <Icon aria-hidden /> : <Spinner size="sm" className="size-[18px]" />}
        </span>
      )}
      <div
        data-slot="alert-text"
        className={cn("col-start-2 flex min-w-0 flex-col gap-0.5", noIcon && "col-start-1 col-end-3")}
      >
        <p data-slot="alert-title" className="text-[15px] leading-6 font-bold">
          {title}
        </p>
        {children ? (
          <div
            data-slot="alert-description"
            className="text-[14px] leading-[1.65] text-fg-body [&_a]:font-semibold [&_a]:text-accent-text [&_a]:underline [&_a]:underline-offset-3"
          >
            {children}
          </div>
        ) : null}
        {actions ? <div className="mt-2.5 flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      {onDismiss && dismissLabel ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="col-start-3 row-start-1 -my-1 -me-1.5 bg-transparent text-fg-muted"
        >
          <XIcon aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}

export { Alert, alertVariants };
