"use client";

import { CircleCheck, Info, OctagonX, TriangleAlert, X } from "lucide-react";
import type { ReactNode } from "react";
import { toast as sonner } from "sonner";
import { cn } from "@/lib/utils/cn";

/*
 * GameArc toast, built from scratch. Sonner only queues, stacks and animates them;
 * everything you see is this component.
 *
 * Look: a raised card; the type is a solid colour tile with a white icon; bold title,
 * one line of detail, an optional text action under it; a thin timer line along the
 * bottom in the type's colour that pauses while the pointer is over the toast.
 */

export type ToastType = "success" | "error" | "warning" | "info";

const TYPES: Record<
  ToastType,
  { icon: typeof Info; tile: string; bar: string; action: string }
> = {
  success: {
    icon: CircleCheck,
    tile: "bg-[#00a88e]",
    bar: "bg-[#00a88e]",
    action: "text-success",
  },
  error: {
    icon: OctagonX,
    tile: "bg-[#d6303a]",
    bar: "bg-[#d6303a]",
    action: "text-error",
  },
  warning: {
    icon: TriangleAlert,
    tile: "bg-[#e89a00]",
    bar: "bg-[#e89a00]",
    action: "text-warning",
  },
  info: {
    icon: Info,
    tile: "bg-primary-500",
    bar: "bg-primary-500",
    action: "text-brand-primary",
  },
};

export type ToastProps = {
  type: ToastType;
  title: ReactNode;
  description?: ReactNode;
  action?: { label: string; onClick: () => void };
  /** ms; 0 hides the timer line (for static previews) */
  duration?: number;
  onClose?: () => void;
  className?: string;
};

export function Toast({
  type,
  title,
  description,
  action,
  duration = 4000,
  onClose,
  className,
}: ToastProps) {
  const t = TYPES[type];
  const Icon = t.icon;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "group/toast relative flex w-[min(400px,calc(100vw-2rem))] items-start gap-3 overflow-hidden rounded-2xl bg-surface-raised p-3.5 pe-11 text-start font-sans",
        "shadow-[0_14px_36px_-14px_rgba(11,31,61,0.32)] ring-1 ring-border-default",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl text-white",
          t.tile,
        )}
      >
        <Icon className="size-5" strokeWidth={2.25} />
      </span>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm leading-5 font-bold text-strong">{title}</p>
        {description ? (
          <p className="mt-0.5 text-[13px] leading-5 text-weaker">
            {description}
          </p>
        ) : null}
        {action ? (
          <button
            type="button"
            onClick={action.onClick}
            className={cn(
              "mt-1.5 text-[13px] font-bold hover:underline",
              t.action,
            )}
          >
            {action.label}
          </button>
        ) : null}
      </div>

      {onClose ? (
        <button
          type="button"
          aria-label="إغلاق"
          onClick={onClose}
          className="absolute top-3 end-3 flex size-7 items-center justify-center rounded-full text-weakest transition-colors hover:bg-surface-neutral hover:text-strong"
        >
          <X className="size-4" />
        </button>
      ) : null}

      {duration > 0 ? (
        <span
          aria-hidden
          className={cn(
            "absolute bottom-0 start-0 h-[3px] w-full animate-[ga-toast-timer_linear_forwards] opacity-80 group-hover/toast:[animation-play-state:paused] rtl:origin-right ltr:origin-left",
            t.bar,
          )}
          style={{ animationDuration: `${duration}ms` }}
        />
      ) : null}
    </div>
  );
}

type Options = {
  description?: ReactNode;
  action?: { label: string; onClick: () => void };
  duration?: number;
  id?: string | number;
};

const DEFAULT_DURATION = 4000;

function show(type: ToastType, title: ReactNode, options: Options = {}) {
  const duration =
    options.duration ?? (type === "error" ? 6000 : DEFAULT_DURATION);
  return sonner.custom(
    (id) => (
      <Toast
        type={type}
        title={title}
        description={options.description}
        duration={duration}
        onClose={() => sonner.dismiss(id)}
        action={
          options.action
            ? {
                label: options.action.label,
                onClick: () => {
                  options.action?.onClick();
                  sonner.dismiss(id);
                },
              }
            : undefined
        }
      />
    ),
    { duration, id: options.id },
  );
}

/** Same calls as before (toast.success("…", { description })), now drawn by the GameArc toast. */
export const toast = {
  success: (title: ReactNode, options?: Options) =>
    show("success", title, options),
  error: (title: ReactNode, options?: Options) => show("error", title, options),
  warning: (title: ReactNode, options?: Options) =>
    show("warning", title, options),
  info: (title: ReactNode, options?: Options) => show("info", title, options),
  dismiss: (id?: string | number) => sonner.dismiss(id),
};
