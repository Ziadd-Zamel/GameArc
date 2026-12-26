"use client";

import { useFormatter } from "next-intl";
import { cn } from "@/lib/utils/cn";

/** A labelled amount in pounds, inside a <dl>. was = the price before a discount */
export default function Money({
  label,
  value,
  was,
  strong,
  profit,
}: {
  label: string;
  value: number | null;
  was?: number | null;
  strong?: boolean;
  /** Green when it earns, red when it loses */
  profit?: boolean;
}) {
  const format = useFormatter();
  const money = (n: number) => format.number(n, { style: "currency", currency: "EGP" });

  return (
    <div className="min-w-0">
      <dt className="text-weaker">{label}</dt>
      <dd
        className={cn(
          "tabular-nums",
          strong ? "font-semibold text-strong" : "text-weak",
          profit && value !== null && (value < 0 ? "text-error" : "text-success"),
        )}
      >
        {value === null ? "—" : <bdi>{money(value)}</bdi>}
        {was && value !== null && was > value ? (
          <bdi className="ms-1.5 font-normal text-weaker line-through">{money(was)}</bdi>
        ) : null}
      </dd>
    </div>
  );
}
