"use client";

import { AlertCircle, FileX, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface TableEmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function TableEmptyState({ title, description, icon, className }: TableEmptyStateProps) {
  const t = useTranslations("States");

  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-16 text-center", className)}>
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-brand-primary-weakest text-brand-primary">
        {icon ?? <FileX className="size-8" />}
      </div>
      <h3 className="mb-1 text-base font-semibold text-strong">{title ?? t("empty_title")}</h3>
      <p className="max-w-sm text-sm text-weaker">{description ?? t("empty_description")}</p>
    </div>
  );
}

interface TableErrorStateProps {
  title?: string;
  /** The backend message from catchError */
  error?: string | Error;
  className?: string;
}

/** Shown when a list read fails. "Try again" re-runs the server component. */
export function TableErrorState({ title, error, className }: TableErrorStateProps) {
  const t = useTranslations("States");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const message = error instanceof Error ? error.message : error;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl bg-surface-raised px-6 py-16 text-center",
        className,
      )}
    >
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-red-weakest text-error">
        <AlertCircle className="size-8" />
      </div>
      <h3 className="mb-1 text-base font-semibold text-strong">{title ?? t("error_title")}</h3>
      <p className="mb-6 max-w-sm text-sm text-weaker">{message || t("error_description")}</p>
      <Button
        variant="ghost"
        size="lg"
        className="rounded-lg"
        disabled={isPending}
        onClick={() => startTransition(() => router.refresh())}
      >
        <RefreshCw className={cn("size-4", isPending && "animate-spin")} />
        {t("retry")}
      </Button>
    </div>
  );
}

interface TableLoadingStateProps {
  rows?: number;
  className?: string;
}

export function TableLoadingState({ rows = 5, className }: TableLoadingStateProps) {
  return (
    <div className={cn("space-y-3 rounded-xl bg-surface-raised p-6", className)}>
      {Array.from({ length: rows }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton rows
        <div key={i} className="flex gap-4">
          <div className="h-4 w-1/4 animate-pulse rounded bg-surface-neutral" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-surface-neutral" />
          <div className="h-4 w-1/5 animate-pulse rounded bg-surface-neutral" />
          <div className="h-4 w-1/6 animate-pulse rounded bg-surface-neutral" />
        </div>
      ))}
    </div>
  );
}
