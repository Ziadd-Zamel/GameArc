import * as React from "react"
import { cn } from "cn"

/*
 * GameArc price (from the old kit). Egyptian pounds, always with Latin digits so amounts read the same in both
 * languages; each amount is isolated so it never reorders inside mixed text.
 *  - Price: the selling price. `from` (the words, e.g. "From") marks a starting price when a product has several
 *    packages. A previous price shows only when it is really higher (never invent discounts): struck through, with
 *    screen-reader labels, and optionally a DiscountTag beside it (`discount`). `stack` puts it under the price.
 *    `free` shows the given words in green instead of 0. Sizes xs 13, sm 15, md 20, lg 28, xl 32 (heading font).
 *  - Amount: just the number and currency (summary rows, "each" lines). `muted` for secondary amounts.
 *  - DiscountTag: "10% off" or "Save EGP 30", from a real compare-at price only.
 *  - FaceValue: a gift card's value in its own currency (USD, EUR…), kept apart from the EGP price.
 *  - PriceRange, PriceLoading (a shimmer with a label), PriceUnavailable (muted words).
 */
type Size = "xs" | "sm" | "md" | "lg" | "xl"

const SIZE: Record<Size, string> = {
  xs: "text-[13px]",
  sm: "text-[15px]",
  md: "text-[20px]",
  lg: "text-[28px]",
  xl: "font-heading text-[32px]",
}

function formatEgp(amount: number, locale: string) {
  return new Intl.NumberFormat(locale.startsWith("ar") ? "ar-EG-u-nu-latn" : "en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

/** Percentage off, from a real compare-at price; 0 when there is no real discount. */
const discountPct = (price: number, was?: number | null) => (was && was > price ? Math.round(((was - price) / was) * 100) : 0)

function Amount({ value, locale, size = "md", muted, className }: { value: number; locale: string; size?: Size; muted?: boolean; className?: string }) {
  return (
    <bdi
      dir="ltr"
      data-slot="amount"
      className={cn("leading-tight font-bold whitespace-nowrap text-fg-strong tabular-nums", SIZE[size], muted && "font-medium text-fg-muted", className)}
    >
      {formatEgp(value, locale)}
    </bdi>
  )
}

/** `label(pct)` gives the words, e.g. (n) => `${n}% off`; `as="amount"` shows `saveLabel` and the amount saved. */
function DiscountTag({
  price,
  was,
  locale,
  label,
  as = "percent",
  saveLabel,
  size = "sm",
  className,
}: {
  price: number
  was?: number | null
  locale: string
  label: (pct: number) => string
  as?: "percent" | "amount"
  saveLabel?: string
  size?: "sm" | "md"
  className?: string
}) {
  const pct = discountPct(price, was)
  if (!pct || !was) return null
  return (
    <span
      data-slot="discount-tag"
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-full bg-[#fdeceb] px-[7px] text-[12px] font-bold whitespace-nowrap text-[#b3261e] dark:bg-danger-subtle dark:text-danger-text",
        size === "md" && "h-6 text-[13px]",
        className
      )}
    >
      {as === "percent" ? (
        label(pct)
      ) : (
        <>
          {saveLabel} <Amount value={was - price} locale={locale} size="xs" className="text-inherit" />
        </>
      )}
    </span>
  )
}

function Price({
  amount,
  was,
  locale,
  size = "md",
  from,
  labels,
  free,
  discount,
  stack,
  className,
}: {
  amount: number
  was?: number | null
  locale: string
  size?: Size
  /** The starting-price words ("From"), when the product has several packages. */
  from?: string
  /** Screen-reader words for the two prices, needed with `was`. */
  labels?: { now: string; was: string }
  /** The words for a free item; shown when amount is 0. */
  free?: string
  /** Show a discount tag beside the previous price. */
  discount?: { label: (pct: number) => string }
  /** Previous price under the current one instead of beside it. */
  stack?: boolean
  className?: string
}) {
  const onSale = was != null && was > amount
  return (
    <span
      data-slot="price"
      className={cn("inline-flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5", stack && "flex-col items-start", className)}
    >
      <span className="inline-flex items-baseline gap-[5px]">
        {from ? <span className="text-[13px] font-medium text-fg-muted">{from}</span> : null}
        {onSale && labels ? <span className="sr-only">{labels.now} </span> : null}
        {amount === 0 && free ? (
          <span className={cn("font-bold text-success-text", SIZE[size])}>{free}</span>
        ) : (
          <Amount value={amount} locale={locale} size={size} />
        )}
      </span>
      {onSale ? (
        <span className="inline-flex items-center gap-1.5">
          <s className="decoration-fg-muted">
            {labels ? <span className="sr-only">{labels.was} </span> : null}
            <Amount value={was} locale={locale} size="xs" muted />
          </s>
          {discount ? <DiscountTag price={amount} was={was} locale={locale} label={discount.label} /> : null}
        </span>
      ) : null}
    </span>
  )
}

function FaceValue({ value, currency, max, size = "md", className }: { value: number; currency: string; max?: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const f = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n)
  return (
    <bdi
      dir="ltr"
      data-slot="face-value"
      className={cn("font-bold whitespace-nowrap text-fg-strong tabular-nums", size === "sm" ? "text-[13px]" : size === "lg" ? "text-[28px]" : "text-[15px]", className)}
    >
      {max && max !== value ? `${f(value)} – ${f(max)}` : f(value)}
    </bdi>
  )
}

function PriceRange({ min, max, locale, size = "md" }: { min: number; max: number; locale: string; size?: Size }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 text-fg-muted">
      <Amount value={min} locale={locale} size={size} />
      <span aria-hidden>–</span>
      <Amount value={max} locale={locale} size={size} />
    </span>
  )
}

function PriceLoading({ label, size = "md" }: { label: string; size?: "sm" | "md" }) {
  return (
    <span
      role="status"
      className={cn(
        "inline-block h-[1.2em] animate-shimmer rounded-[6px] bg-[linear-gradient(90deg,var(--bg-skeleton)_0%,var(--bg-skeleton-shine)_50%,var(--bg-skeleton)_100%)] bg-size-[200%_100%] align-middle motion-reduce:animate-none",
        size === "sm" ? "w-16" : "w-[84px]"
      )}
    >
      <span className="sr-only">{label}</span>
    </span>
  )
}

function PriceUnavailable({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("text-[14px] font-semibold text-fg-muted", className)}>{children}</span>
}

export { Amount, DiscountTag, FaceValue, Price, PriceLoading, PriceRange, PriceUnavailable, discountPct, formatEgp }
