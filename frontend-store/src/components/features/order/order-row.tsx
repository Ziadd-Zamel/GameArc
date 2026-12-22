import * as React from "react";

/** One line of an order, inside a <dl>: its label at the start, the value at the end (checkout and the order page) */
export function OrderRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-divider py-3">
      <dt className="text-[14px] text-fg-muted">{label}</dt>
      <dd className="min-w-0 text-end text-[16px] font-bold break-words text-fg-strong">{children}</dd>
    </div>
  );
}
