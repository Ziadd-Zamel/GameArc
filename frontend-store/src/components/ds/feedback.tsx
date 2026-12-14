"use client";

import { AlertTriangle, CheckCircle2, Info, MessageSquare, X, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { IconButton } from "./button";

export type Tone = "info" | "success" | "warning" | "error";
export type AlertTone = Tone | "neutral" | "loading";

const ICONS = { info: Info, success: CheckCircle2, warning: AlertTriangle, error: XCircle, neutral: MessageSquare } as const;

function ToneIcon({ tone }: { tone: AlertTone }) {
  if (tone === "loading") return <span className="ds-spinner" aria-hidden="true" />;
  const I = ICONS[tone];
  return <I aria-hidden="true" />;
}

/**
 * Inline alert: a rounded rectangle with a 20px icon, a title, an optional description, optional actions
 * under the text (never squeezed beside it) and an optional dismiss button. Errors are announced at once
 * (role="alert"); the others are polite status messages. Write only what the app actually knows: never
 * claim a payment, refund or order outcome the application state hasn't confirmed.
 */
export function Alert({
  tone = "info",
  title,
  children,
  icon = true,
  actions,
  onDismiss,
  dismissLabel,
  className,
}: {
  tone?: AlertTone;
  title: ReactNode;
  children?: ReactNode;
  icon?: boolean;
  actions?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("ds-alert", className)} data-tone={tone} data-no-icon={icon ? undefined : ""} role={tone === "error" ? "alert" : "status"} aria-busy={tone === "loading" || undefined}>
      {icon ? (
        <span className="ds-alert__icon">
          <ToneIcon tone={tone} />
        </span>
      ) : null}
      <div className="ds-alert__text">
        <p className="ds-alert__title">{title}</p>
        {children ? <p className="ds-alert__body">{children}</p> : null}
        {actions ? <div className="ds-alert__actions">{actions}</div> : null}
      </div>
      {onDismiss && dismissLabel ? (
        <IconButton label={dismissLabel} size="sm" className="ds-alert__close" onClick={onDismiss}>
          <X aria-hidden="true" />
        </IconButton>
      ) : null}
    </div>
  );
}

