"use client";

import { formatNumber, useCommerce } from "./i18n";

type Size = "xs" | "sm" | "md" | "lg" | "xl";

/**
 * An amount in EGP. Arabic reads "55 ج.م", English "EGP 55". Digits are always Latin and the whole amount is
 * isolated, so it never reorders inside mixed text.
 */
export function Amount({ value, size = "md", decimals, muted }: { value: number; size?: Size; decimals?: number; muted?: boolean }) {
  const { t, locale, dir } = useCommerce();
  const num = <span className="cm-amount__num">{formatNumber(value, decimals)}</span>;
  const cur = <span className="cm-amount__cur">{t.currency}</span>;
  return (
    <bdi className="cm-amount" data-size={size} data-muted={muted || undefined} dir={dir}>
      {locale === "ar" ? (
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

/** Percentage off, worked out from a real compare-at price; nothing when there is no real discount. */
export const discountPct = (price: number, was?: number | null) => (was && was > price ? Math.round(((was - price) / was) * 100) : 0);

export function DiscountTag({ price, was, as = "percent", size = "sm" }: { price: number; was?: number | null; as?: "percent" | "amount"; size?: "sm" | "md" }) {
  const { t } = useCommerce();
  const pct = discountPct(price, was);
  if (!pct || !was) return null;
  return (
    <span className="cm-discount" data-size={size}>
      {as === "percent" ? (
        t.off(pct)
      ) : (
        <>
          {t.save} <Amount value={was - price} size="xs" />
        </>
      )}
    </span>
  );
}

/**
 * The selling price. `from` marks a starting price (the product has several packages). A previous price shows
 * only when it is really higher, struck through and named for screen readers.
 */
export function Price({
  amount,
  was,
  from,
  size = "md",
  discount,
  stack,
}: {
  amount: number;
  was?: number | null;
  from?: boolean;
  size?: Size;
  /** Show the discount tag next to the price. */
  discount?: "percent" | "amount";
  /** Previous price under the current one instead of beside it. */
  stack?: boolean;
}) {
  const { t } = useCommerce();
  const onSale = !!was && was > amount;
  return (
    <span className="cm-price" data-stack={stack || undefined}>
      <span className="cm-price__now">
        {from ? <span className="cm-price__from">{t.from}</span> : null}
        {onSale ? <span className="ds-sr">{t.now} </span> : null}
        {amount === 0 ? <span className="cm-price__free">{t.free}</span> : <Amount value={amount} size={size} />}
      </span>
      {onSale ? (
        <span className="cm-price__was-row">
          <s className="cm-price__was">
            <span className="ds-sr">{t.was} </span>
            <Amount value={was} size="xs" muted />
          </s>
          {discount ? <DiscountTag price={amount} was={was} as={discount} /> : null}
        </span>
      ) : null}
    </span>
  );
}

/** A gift card's face value, in its own currency (USD, EUR…), kept apart from the selling price in EGP. */
export function FaceValue({ value, currency, max, size = "md" }: { value: number; currency: string; max?: number; size?: "sm" | "md" | "lg" }) {
  const f = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  return (
    <bdi className="cm-face" data-size={size} dir="ltr">
      {max && max !== value ? `${f(value)} – ${f(max)}` : f(value)}
    </bdi>
  );
}

export function PriceRange({ min, max, size = "md" }: { min: number; max: number; size?: Size }) {
  return (
    <span className="cm-range">
      <Amount value={min} size={size} />
      <span aria-hidden="true">–</span>
      <Amount value={max} size={size} />
    </span>
  );
}

export function PriceLoading({ size = "md" }: { size?: Size }) {
  const { t } = useCommerce();
  return (
    <span className="cm-price-loading" data-size={size} role="status">
      <span className="ds-sr">{t.loadingPrice}</span>
    </span>
  );
}

export function PriceUnavailable({ label }: { label?: string }) {
  const { t } = useCommerce();
  return <span className="cm-price-na">{label ?? t.unavailable}</span>;
}

export type SummaryKind = "line" | "subtotal" | "discount" | "fee" | "total";

/** A line of a price summary. Discounts read as negative; the total is emphasised. */
export function SummaryRow({ label, amount, kind = "line", hint }: { label: string; amount: number; kind?: SummaryKind; hint?: string }) {
  const { t } = useCommerce();
  return (
    <div className="cm-sumrow" data-kind={kind}>
      <dt>
        {label}
        {hint ? <span className="cm-sumrow__hint">{hint}</span> : null}
      </dt>
      <dd>
        {kind === "discount" ? <span className="cm-sumrow__minus">−</span> : null}
        {amount === 0 && kind === "fee" ? <span className="cm-price__free">{t.free}</span> : <Amount value={amount} size={kind === "total" ? "lg" : "sm"} />}
      </dd>
    </div>
  );
}

export function SummaryList({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <dl className="cm-sumlist" aria-label={label}>
      {children}
    </dl>
  );
}
