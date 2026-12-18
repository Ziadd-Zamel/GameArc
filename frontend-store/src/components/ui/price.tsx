import * as React from "react";
import { cn } from "cn";

/*
 * GameArc price (from the old kit). Egyptian pounds, always with Latin digits so amounts read the same
 * in both languages; kept left-to-right inside Arabic text. An optional `was` price shows struck through
 * (only when the API gives one: never invent discounts). Screen readers hear "now" / "was" labels.
 * `free` shows the given free label in green instead of 0.
 * Sizes: sm 15px, md 20px, lg 28px.
 */
function formatEgp(amount: number, locale: string) {
  return new Intl.NumberFormat(locale.startsWith("ar") ? "ar-EG-u-nu-latn" : "en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

const SIZE = { sm: "text-[15px]", md: "text-[20px]", lg: "text-[28px]" } as const;

function Price({
  amount,
  was,
  locale,
  size = "md",
  labels,
  free,
  className,
}: {
  amount: number;
  was?: number;
  locale: string;
  size?: keyof typeof SIZE;
  /** Screen-reader words for the two prices, needed with `was`. */
  labels?: { now: string; was: string };
  /** The words for a free item; shown when amount is 0. */
  free?: string;
  className?: string;
}) {
  return (
    <span data-slot="price" className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)}>
      {amount === 0 && free ? (
        <span className={cn("font-bold text-success-text", SIZE[size])}>{free}</span>
      ) : (
        <span className={cn("leading-tight font-bold text-fg-strong tabular-nums", SIZE[size])}>
          {was !== undefined && labels ? <span className="sr-only">{labels.now} </span> : null}
          <bdi dir="ltr">{formatEgp(amount, locale)}</bdi>
        </span>
      )}
      {was !== undefined ? (
        <s className="text-[14px] font-medium text-fg-muted tabular-nums decoration-1">
          {labels ? <span className="sr-only">{labels.was} </span> : null}
          <bdi dir="ltr">{formatEgp(was, locale)}</bdi>
        </s>
      ) : null}
    </span>
  );
}

export { Price, formatEgp };
