"use client";

import { ImageOff } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { convertCurrency } from "@/lib/utils/convert-currency";

/** "4.75 USD", or — when the provider gave no price */
export function Money({
  amount,
  currency,
  maximumFractionDigits = 4,
}: {
  amount: string | number | null;
  currency: string | null;
  maximumFractionDigits?: number;
}) {
  const format = useFormatter();
  if (amount === null) return <span className="text-weaker">—</span>;
  return (
    <span dir="ltr" className="whitespace-nowrap">
      {format.number(Number(amount), { maximumFractionDigits })} {currency ?? ""}
    </span>
  );
}

/**
 * The provider price shown in the zone's currency first (what the admin thinks in),
 * with the provider's own price under it.
 */
export function ItemPrice({
  amount,
  currency,
  zone,
}: {
  amount: string | null;
  currency: string | null;
  zone: ZonePricing | null;
}) {
  const t = useTranslations("Providers");
  const converted =
    amount !== null && currency && zone
      ? convertCurrency(Number(amount), currency, zone.currency, zone.rates)
      : null;

  return (
    <div className="min-w-0">
      <p className="text-xs text-weaker">{t("provider_price")}</p>
      {converted !== null && zone ? (
        <>
          <p className="text-lg font-bold leading-tight text-strong">
            <Money amount={converted} currency={zone.currency} maximumFractionDigits={2} />
          </p>
          <p className="text-xs text-weaker">
            <Money amount={amount} currency={currency} />
          </p>
        </>
      ) : (
        <p className="text-lg font-bold leading-tight text-strong">
          <Money amount={amount} currency={currency} />
        </p>
      )}
    </div>
  );
}

/** Provider images are external, so a plain <img> (no Next image domains to keep in sync) */
export function ItemImage({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  if (!src) {
    return (
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-neutral text-weaker",
          className,
        )}
      >
        <ImageOff className="size-4" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- external provider images, any host
    <img
      src={src}
      alt={alt}
      className={cn("size-10 shrink-0 rounded-lg object-cover", className)}
      loading="lazy"
    />
  );
}

/**
 * "In stock · 1M" (provider quantities can be huge placeholders like 1000000).
 * No stock reported (G2Bulk top-ups) means listed in the provider's latest catalogue: sync marks
 * everything it no longer lists sold out, so what's left can be ordered.
 */
export function StockBadge({ inStock, quantity }: { inStock: boolean | null; quantity: number | null }) {
  const t = useTranslations("Providers");
  const format = useFormatter();
  return (
    <Badge
      variant={inStock === false ? "error" : "success"}
      tone="subtle"
      shape="rounded"
      className="shrink-0"
    >
      {inStock ? t("in_stock") : t(inStock === null ? "stock_unreported" : "out_of_stock")}
      {inStock && quantity !== null ? ` · ${format.number(quantity, { notation: "compact" })}` : ""}
    </Badge>
  );
}

/** A small grey fact on a card: region, face value, required ids… */
export function ItemChip({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <span
      title={title}
      className="inline-flex items-center rounded-md bg-surface-neutral px-2 py-0.5 text-xs font-medium text-weak"
    >
      {children}
    </span>
  );
}
