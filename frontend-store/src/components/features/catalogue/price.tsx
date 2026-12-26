"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import { isRtl } from "@/i18n/routing";

/*
 * The store's prices (from the old commerce kit, as approved): Egyptian pounds with Latin digits; the currency word
 * ("EGP" / "ج.م") smaller and lighter than the number, after it in Arabic and before it in English.
 *  - Price: the selling price. `from` marks a starting price (several packages). A previous price shows only when it
 *    is really higher (never invent discounts): struck through and named for screen readers; `discount` adds the tag.
 *  - Amount, DiscountTag, FaceValue (a gift card's value in its own currency), PriceRange, PriceLoading,
 *    PriceUnavailable.
 * Sizes: xs 13, sm 15, md 17, lg 20, xl 26 (heading font).
 * Parts carry data-slot names (amount, amount-cur, price-from, price-na) so a card can recolour them.
 */
type Size = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE: Record<Size, string> = {
  xs: "text-[13px]",
  sm: "text-[15px]",
  md: "text-[17px]",
  lg: "text-[20px]",
  xl: "font-heading text-[26px]",
};

const formatNumber = (n: number, decimals?: number) =>
  new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: decimals ?? (n % 1 ? 2 : 0),
    maximumFractionDigits: decimals ?? 2,
  }).format(n);

/** Percentage off, worked out from a real compare-at price; 0 when there is no real discount. */
const discountPct = (price: number, was?: number | null) =>
  was && was > price ? Math.round(((was - price) / was) * 100) : 0;

function Amount({
  value,
  size = "md",
  decimals,
  muted,
  className,
}: {
  value: number;
  size?: Size;
  decimals?: number;
  muted?: boolean;
  className?: string;
}) {
  const t = useTranslations("Store");
  const locale = useLocale();
  const num = (
    <span dir="ltr" className="text-[1em]">
      {formatNumber(value, decimals)}
    </span>
  );
  const cur = (
    <span
      data-slot="amount-cur"
      className={cn("text-[0.72em] font-semibold", muted ? "text-inherit" : "text-fg-body")}
    >
      {t("currency")}
    </span>
  );
  return (
    <bdi
      dir={isRtl(locale) ? "rtl" : "ltr"}
      data-slot="amount"
      data-muted={muted || undefined}
      className={cn(
        "inline-flex items-baseline gap-[0.28em] leading-[1.2] font-bold whitespace-nowrap text-fg-strong tabular-nums",
        SIZE[size],
        muted && "font-medium text-fg-muted",
        className,
      )}
    >
      {isRtl(locale) ? (
        <>
          {num}
          {cur}
        </>
      ) : (
        <>
          {cur}
          {num}
        </>
      )}
    </bdi>
  );
}

/** The price before a discount, crossed out. The line is drawn: text-decoration doesn't reach into Amount's flex box */
function OldPrice({ value, size = "xs", className }: { value: number; size?: Size; className?: string }) {
  const t = useTranslations("Store");
  return (
    <s
      className={cn(
        "relative inline-block leading-none text-fg-muted no-underline after:absolute after:inset-x-0 after:top-1/2 after:h-[1.5px] after:rounded-full after:bg-current",
        className,
      )}
    >
      <span className="sr-only">{t("was")} </span>
      <Amount value={value} size={size} muted />
    </s>
  );
}

function DiscountTag({
  price,
  was,
  as = "percent",
  size = "sm",
  className,
}: {
  price: number;
  was?: number | null;
  as?: "percent" | "amount";
  size?: "sm" | "md";
  className?: string;
}) {
  const t = useTranslations("Store");
  const pct = discountPct(price, was);
  if (!pct || !was) return null;
  return (
    <span
      data-slot="discount-tag"
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-full bg-[#fdeceb] px-[7px] text-[12px] font-bold whitespace-nowrap text-[#b3261e] dark:bg-danger-subtle dark:text-danger-text [&_[data-slot=amount-cur]]:text-inherit [&_[data-slot=amount]]:text-inherit [&_[data-slot=amount]]:text-[length:inherit]",
        size === "md" && "h-6 text-[13px]",
        className,
      )}
    >
      {as === "percent" ? (
        t("off", { pct })
      ) : (
        <>
          {t("save")} <Amount value={was - price} size="xs" />
        </>
      )}
    </span>
  );
}

function Price({
  amount,
  was,
  from,
  size = "md",
  discount,
  stack,
  className,
}: {
  amount: number;
  was?: number | null;
  /** Marks a starting price (the product has several packages). */
  from?: boolean;
  size?: Size;
  /** Show the discount tag next to the price. */
  discount?: "percent" | "amount";
  /** Previous price under the current one instead of beside it. */
  stack?: boolean;
  className?: string;
}) {
  const t = useTranslations("Store");
  const onSale = !!was && was > amount;
  return (
    <span
      data-slot="price"
      data-stack={stack || undefined}
      className={cn(
        "inline-flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5",
        stack && "flex-col items-start",
        className,
      )}
    >
      <span data-slot="price-now" className="inline-flex items-baseline gap-[5px]">
        {from ? (
          <span data-slot="price-from" className="text-[13px] font-medium text-fg-muted">
            {t("fromShort")}
          </span>
        ) : null}
        {onSale ? <span className="sr-only">{t("now")} </span> : null}
        {amount === 0 ? (
          <span className="font-bold text-success-text">{t("free")}</span>
        ) : (
          <Amount value={amount} size={size} />
        )}
      </span>
      {onSale ? (
        <span className="inline-flex items-center gap-1.5">
          <OldPrice value={was} />
          {discount ? <DiscountTag price={amount} was={was} as={discount} /> : null}
        </span>
      ) : null}
    </span>
  );
}

/** A gift card's face value, in its own currency (USD, EUR…), kept apart from the selling price in EGP. */
function FaceValue({
  value,
  currency,
  max,
  size = "md",
  className,
}: {
  value: number;
  currency: string;
  max?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const f = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: n % 1 ? 2 : 0,
    }).format(n);
  return (
    <bdi
      dir="ltr"
      data-slot="face-value"
      className={cn(
        "font-bold whitespace-nowrap text-fg-strong tabular-nums",
        size === "sm" ? "text-[13px]" : size === "lg" ? "text-[20px]" : undefined,
        className,
      )}
    >
      {max && max !== value ? `${f(value)} – ${f(max)}` : f(value)}
    </bdi>
  );
}

function PriceRange({ min, max, size = "md" }: { min: number; max: number; size?: Size }) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <Amount value={min} size={size} />
      <span aria-hidden>–</span>
      <Amount value={max} size={size} />
    </span>
  );
}

function PriceLoading({ size = "md" }: { size?: Size }) {
  const t = useTranslations("Store");
  return (
    <span
      role="status"
      className={cn(
        "inline-block h-[1.2em] animate-shimmer rounded-[6px] bg-[linear-gradient(90deg,var(--bg-skeleton)_0%,var(--bg-skeleton-shine)_50%,var(--bg-skeleton)_100%)] bg-size-[200%_100%] align-middle motion-reduce:animate-none",
        size === "sm" ? "w-16" : "w-[84px]",
      )}
    >
      <span className="sr-only">{t("loadingPrice")}</span>
    </span>
  );
}

function PriceUnavailable({ label, className }: { label?: string; className?: string }) {
  const t = useTranslations("Store");
  return (
    <span data-slot="price-na" className={cn("text-[14px] font-semibold text-fg-muted", className)}>
      {label ?? t("unavailable")}
    </span>
  );
}

export {
  Amount,
  DiscountTag,
  FaceValue,
  OldPrice,
  Price,
  PriceLoading,
  PriceRange,
  PriceUnavailable,
  discountPct,
  formatNumber,
};
