import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Sticky order summary beside the buying steps: lines, total, and the one main button. */
export default function OrderSummary({
  title,
  lines,
  totalLabel,
  total,
  action,
  footnote,
  className,
}: {
  title: string;
  lines: { label: string; value: ReactNode }[];
  totalLabel: string;
  total: string;
  action: ReactNode;
  footnote?: ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "sticky top-24 rounded-xl bg-surface-raised p-5 shadow-sm",
        className,
      )}
    >
      <h2 className="mb-4 text-base font-bold text-strong">{title}</h2>
      <dl className="space-y-3 text-sm">
        {lines.map((l) => (
          <div
            key={l.label}
            className="flex items-center justify-between gap-4"
          >
            <dt className="text-weaker">{l.label}</dt>
            <dd className="text-end font-semibold text-strong">{l.value}</dd>
          </div>
        ))}
      </dl>
      <div className="my-4 h-px bg-border-default" />
      <div className="mb-5 flex items-baseline justify-between">
        <span className="text-sm font-semibold text-weak">{totalLabel}</span>
        <span className="font-heading text-2xl font-bold text-strong">
          {total}
        </span>
      </div>
      {action}
      {footnote ? (
        <div className="mt-3 text-center text-[13px] text-weaker">
          {footnote}
        </div>
      ) : null}
    </aside>
  );
}
