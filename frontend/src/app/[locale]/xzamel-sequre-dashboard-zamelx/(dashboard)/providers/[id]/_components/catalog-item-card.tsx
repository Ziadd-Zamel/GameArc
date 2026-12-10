"use client";

import type { ReactNode } from "react";
import CopyButton from "@/components/shared/copy-button";
import { ItemPrice, StockBadge } from "./catalog-cells";

type CatalogItemCardProps = {
  item: ProviderTopup | ProviderGiftCard;
  /** Price shown in the zone's currency when rates are available */
  zone: ZonePricing | null;
  /** Chips under the name: region, face value, required ids… */
  details?: ReactNode;
};

/** One package or gift card as the provider sells it (view only). */
export default function CatalogItemCard({ item, zone, details }: CatalogItemCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border-default bg-surface-raised p-4">
      {/* Name + stock */}
      <div className="flex items-start justify-between gap-3">
        <h4 className="line-clamp-2 text-start text-sm font-bold text-strong" title={item.name}>
          {/* bdi: names like "2100 GEMS (Global)" keep their own order inside an Arabic page */}
          <bdi>{item.name}</bdi>
        </h4>
        <StockBadge inStock={item.inStock} quantity={item.stockQuantity} />
      </div>

      {details ? <div className="flex flex-wrap gap-1.5">{details}</div> : null}

      {/* Price + SKU */}
      <div className="mt-auto flex items-end justify-between gap-3 border-t border-border-default pt-3">
        <ItemPrice amount={item.providerPrice} currency={item.providerCurrency} zone={zone} />
        <div className="flex min-w-0 items-center gap-1 text-xs text-weaker">
          <span className="max-w-[120px] truncate" dir="ltr" title={item.providerSku}>
            {item.providerSku}
          </span>
          <CopyButton value={item.providerSku} className="size-7 shrink-0" />
        </div>
      </div>
    </div>
  );
}
