"use client";

import { ImageOff } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

/** The discount the store shows beside a "was" price: whole percent, only when the price is lower */
export function discountPct(
  price: number | null,
  compareAtPrice: number | null,
) {
  if (price === null || compareAtPrice === null || compareAtPrice <= price)
    return null;
  return Math.round((1 - price / compareAtPrice) * 100);
}

/** A package as a card on the product page, for the dialog's preview */
export default function PackageTile({
  name,
  bonus,
  imageUrl,
  badge,
  bestValue,
  price,
  compareAtPrice,
  currency,
  units,
}: {
  name: string;
  bonus: string;
  imageUrl: string | null;
  badge: PackageBadge | null;
  bestValue?: boolean;
  price: number | null;
  compareAtPrice: number | null;
  currency: string | null;
  units: number | null;
}) {
  const t = useTranslations("Packages");
  const format = useFormatter();
  const money = (value: number, digits?: number) =>
    currency
      ? format.number(value, {
          style: "currency",
          currency,
          ...(digits !== undefined && { maximumFractionDigits: digits }),
        })
      : format.number(value);
  const off = discountPct(price, compareAtPrice);

  return (
    <div className="relative overflow-hidden rounded-xl border border-border-default bg-surface-raised p-3">
      {/* Hand-set badge first; "Best value" is worked out */}
      {(badge || bestValue) && (
        <span
          className={cn(
            "absolute start-2 top-2 z-10 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
            badge
              ? "bg-brand-primary text-white"
              : "bg-brand-secondary-strong text-on-cta",
          )}
        >
          {badge ? t(`badges.${badge}`) : t("best_value")}
        </span>
      )}
      {off !== null && (
        <span
          dir="ltr"
          className="absolute end-2 top-2 z-10 rounded-full bg-error px-2 py-0.5 text-[10px] font-bold text-white"
        >
          −{off}%
        </span>
      )}

      <div className="mx-auto flex aspect-square w-24 items-center justify-center overflow-hidden rounded-lg bg-surface-neutral">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <ImageOff className="size-6 text-weakest" />
        )}
      </div>

      <div className="mt-3 space-y-0.5 text-center">
        <p dir="auto" className="truncate text-sm font-bold text-strong">
          {name}
        </p>
        {bonus && (
          <p dir="auto" className="truncate text-xs font-semibold text-success">
            {bonus}
          </p>
        )}
      </div>

      <div className="mt-2 text-center" dir="ltr">
        {price === null ? (
          <p className="text-xs text-weaker">{t("preview_no_price")}</p>
        ) : (
          <>
            <p className="text-base font-bold tabular-nums text-strong">
              {money(price)}
            </p>
            {off !== null && (
              <p className="text-xs tabular-nums text-weaker line-through">
                {money(compareAtPrice!)}
              </p>
            )}
            {units !== null && units > 0 && (
              <p className="mt-1 text-[11px] tabular-nums text-weaker">
                {t("per_unit", { price: money(price / units, 4) })}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
