"use client";

import { CircleCheck, CircleHelp, Loader2 } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Player ID entry. The check button sits inside the field; once the ID is verified the
 * account name shows under it so the customer knows the top-up goes to the right player.
 */
export default function PlayerIdField({
  label,
  placeholder,
  example,
  value,
  onChange,
  onCheck,
  checking,
  verifiedName,
  error,
  checkLabel,
  verifiedLabel,
  helpLabel,
}: {
  label: string;
  placeholder?: string;
  example?: string;
  value: string;
  onChange: (v: string) => void;
  onCheck?: () => void;
  checking?: boolean;
  verifiedName?: string;
  error?: string;
  checkLabel: string;
  verifiedLabel: string;
  helpLabel: string;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-strong">
          {label}
        </label>
        <button
          type="button"
          className="flex items-center gap-1 text-[13px] font-medium text-brand-primary hover:underline"
        >
          <CircleHelp className="size-4" />
          {helpLabel}
        </button>
      </div>
      <div
        className={cn(
          "flex h-12 items-center gap-2 rounded-full border bg-surface-neutral ps-5 pe-1.5 transition-colors",
          "focus-within:border-primary-500 focus-within:bg-surface-raised",
          error
            ? "border-error"
            : verifiedName
              ? "border-success-strong"
              : "border-border-default",
        )}
      >
        <input
          id={id}
          dir="ltr"
          inputMode="numeric"
          value={value}
          placeholder={placeholder}
          aria-invalid={!!error}
          onChange={(e) => onChange(e.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent text-base font-medium text-strong outline-none placeholder:text-weakest rtl:text-right"
        />
        {onCheck ? (
          <button
            type="button"
            onClick={onCheck}
            disabled={!value || checking}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-navy px-4 text-sm font-semibold text-off-white transition-opacity disabled:opacity-50 dark:bg-primary-500"
          >
            {checking ? <Loader2 className="size-4 animate-spin" /> : null}
            {checkLabel}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="text-[13px] font-medium text-error">{error}</p>
      ) : verifiedName ? (
        <p className="flex items-center gap-1.5 text-sm font-medium text-success">
          <CircleCheck className="size-4" />
          {verifiedLabel}{" "}
          <span className="font-bold text-strong">{verifiedName}</span>
        </p>
      ) : example ? (
        <p className="text-[13px] text-weaker">{example}</p>
      ) : null}
    </div>
  );
}
