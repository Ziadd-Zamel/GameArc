"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import ProviderAvatar from "../../../../../compare/_components/provider-avatar";

/** One provider item: who sells it, what it is, where it works, its price and stock */
export default function OfferRow({
  offer,
  best,
  inRegion,
  action,
  zones = [],
}: {
  offer: PackageOffer;
  /** Customer zones: the price is also shown in each one's currency */
  zones?: Pick<PackageZone, "id" | "currencyCode" | "rate">[];
  /** The item orders go to */
  best?: boolean;
  /** Search results: it works in the package's region */
  inRegion?: boolean;
  action?: ReactNode;
}) {
  const t = useTranslations("Packages");
  const format = useFormatter();

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border p-3",
        best ? "border-brand-secondary-strong bg-brand-secondary-weakest" : "border-border-default",
      )}
    >
      <ProviderAvatar name={offer.provider.name} className="size-8 text-xs" />

      <div className="min-w-0 flex-1 space-y-1">
        <p dir="auto" className="truncate text-sm font-semibold text-strong">
          {offer.name}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-weaker">
          <span className="font-medium text-weak">{offer.provider.name}</span>
          {offer.family && <span dir="auto">· {offer.family}</span>}
          <span dir="ltr" className="font-mono">
            · {offer.sku}
          </span>
          <span
            dir="ltr"
            className={cn(
              "rounded px-1.5 py-0.5 font-semibold",
              inRegion ? "bg-brand-primary-weakest text-brand-primary" : "bg-surface-neutral text-weak",
            )}
          >
            {offer.region}
          </span>
        </div>
      </div>

      <div className="shrink-0 space-y-1 text-end">
        <p dir="ltr" className="text-sm font-semibold tabular-nums text-strong">
          {offer.price !== null && offer.currency
            ? `${Number(offer.price).toLocaleString("en", { maximumFractionDigits: 4 })} ${offer.currency}`
            : "—"}
        </p>
        {offer.priceUsd !== null && (
          <div
            dir="ltr"
            className="flex flex-wrap justify-end gap-x-2 text-xs font-semibold tabular-nums text-brand-primary"
          >
            {offer.currency?.toUpperCase() !== "USD" && (
              <span>
                ≈{" "}
                {format.number(offer.priceUsd, {
                  style: "currency",
                  currency: "USD",
                })}
              </span>
            )}
            {zones
              .filter((z) => z.rate !== null && z.currencyCode !== "USD")
              .map((z) => (
                <span key={z.id}>
                  ≈{" "}
                  {format.number(offer.priceUsd! * z.rate!, {
                    style: "currency",
                    currency: z.currencyCode,
                    maximumFractionDigits: 2,
                  })}
                </span>
              ))}
          </div>
        )}
        <div className="flex items-center justify-end gap-1.5">
          {!offer.provider.isActive ? (
            <Badge variant="neutral" tone="subtle" shape="rounded">
              {t("provider_off")}
            </Badge>
          ) : offer.inStock === null ? (
            <Badge variant="neutral" tone="subtle" shape="rounded">
              {t("live_supplier_check")}
            </Badge>
          ) : best ? (
            <Badge variant="primary" tone="subtle" shape="rounded">
              {t("used_for_orders")}
            </Badge>
          ) : (
            <Badge variant={offer.inStock ? "success" : "error"} tone="subtle" shape="rounded">
              {offer.inStock ? t("in_stock") : t("out_of_stock")}
            </Badge>
          )}
        </div>
      </div>

      {action}
    </div>
  );
}
