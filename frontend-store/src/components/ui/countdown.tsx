"use client";

import * as React from "react";
import { cn } from "cn";
import { ClockIcon } from "lucide-react";

/*
 * GameArc countdown (from the old kit): time left until a real end time from the API (an offer's end, a
 * payment window). Never invent urgency. Two looks: cells (navy tiles with white digits, units under
 * them) and compact (a small red pill with a clock). Digits are Latin and left-to-right. The live value
 * is not announced every second; `label` gives the end in words for screen readers.
 */
const subscribe = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
const useNow = () =>
  React.useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => 0,
  );

const pad = (n: number) => String(n).padStart(2, "0");

function Countdown({
  to,
  units,
  label,
  compact,
  className,
}: {
  /** The end time (ms since epoch, or an ISO string). */
  to: number | string;
  /** Unit words, e.g. { d: "days", h: "hours", m: "min", s: "sec" }. */
  units: { d: string; h: string; m: string; s: string };
  label: string;
  compact?: boolean;
  className?: string;
}) {
  const now = useNow();
  const end = Math.floor(new Date(to).getTime() / 1000);
  const left = now ? Math.max(0, end - now) : 0;
  const parts = {
    d: Math.floor(left / 86400),
    h: Math.floor((left % 86400) / 3600),
    m: Math.floor((left % 3600) / 60),
    s: left % 60,
  };
  // Before the page is live the time is unknown: show dashes, never a false 00:00.
  const shown = (["d", "h", "m", "s"] as const).filter((k) => k !== "d" || parts.d > 0 || !now);
  const digits = (k: keyof typeof parts) => (now ? pad(parts[k]) : "--");

  if (compact)
    return (
      <span
        role="timer"
        aria-label={label}
        className={cn(
          "inline-flex h-7 items-center gap-1.5 rounded-full bg-danger-subtle px-3 text-[13px] font-bold text-danger-text tabular-nums",
          className,
        )}
      >
        <ClockIcon aria-hidden className="size-3.5 stroke-[2.25]" />
        <bdi dir="ltr" aria-hidden suppressHydrationWarning>
          {shown.map(digits).join(":")}
        </bdi>
      </span>
    );

  return (
    <div
      role="timer"
      aria-label={label}
      className={cn("inline-flex items-start gap-1.5", className)}
      dir="ltr"
    >
      {shown.map((k, i) => (
        <React.Fragment key={k}>
          {i > 0 ? (
            <span aria-hidden className="grid h-12 place-items-center text-[20px] font-bold text-fg-muted">
              :
            </span>
          ) : null}
          <span aria-hidden className="flex flex-col items-center gap-1">
            <span
              className="grid size-12 place-items-center rounded-[12px] bg-navy text-[20px] font-bold text-white tabular-nums dark:bg-raised dark:shadow-[inset_0_0_0_1px_var(--card-edge)]"
              suppressHydrationWarning
            >
              {digits(k)}
            </span>
            <span className="text-[12px] font-medium text-fg-muted">{units[k]}</span>
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}

export { Countdown };
