"use client";

import { ChevronDown, Trophy } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Fragment, useState } from "react";
import CopyButton from "@/components/shared/copy-button";
import { cn } from "@/lib/utils/cn";
import { convertCurrency } from "@/lib/utils/convert-currency";
import { ItemImage, Money, StockBadge } from "../../providers/[id]/_components/catalog-cells";
import RegionFlag from "../../providers/[id]/_components/region-flag";
import ProviderAvatar from "./provider-avatar";

/** Packs shown before "show all" when every region is listed */
const FIRST_PACKS = 12;

interface CompareRegionSectionProps {
  region: CompareRegionView;
  providers: CompareProvider[];
  zone: ZonePricing | null;
  /** Show every pack at once (the region was picked on its own) */
  expanded: boolean;
}

/**
 * One region: every pack sold there, one row each, with a column per provider so the
 * same pack's prices sit side by side. A row opens to show each provider's own name and SKU.
 */
export default function CompareRegionSection({
  region,
  providers,
  zone,
  expanded,
}: CompareRegionSectionProps) {
  const t = useTranslations("Compare");
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const packs = expanded || showAll ? region.packs : region.packs.slice(0, FIRST_PACKS);
  // Only the providers that sell something here get a column
  const columns = providers.filter((p) => region.providerIds.includes(p.id));
  const others = providers.filter((p) => !region.providerIds.includes(p.id));

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-surface-raised p-4">
      <header className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface-neutral p-3">
        <RegionFlag region={region.label} />
        <h2 className="text-base font-semibold text-strong">{region.label.name}</h2>
        <span className="text-sm text-weaker">
          {t("region_meta", { packs: region.packs.length, comparable: region.comparable })}
        </span>
        {others.length > 0 ? (
          <span className="ms-auto text-xs text-weaker">
            {t("not_here", { names: others.map((p) => p.name).join("، ") })}
          </span>
        ) : null}
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-xs text-weaker">
              <th scope="col" className="px-3 py-2 text-start font-medium">
                {t("pack")}
              </th>
              {columns.map((p) => (
                <th key={p.id} scope="col" className="w-44 px-3 py-2 font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <ProviderAvatar name={p.name} className="size-5 text-[10px]" />
                    <span className="text-strong">{p.name}</span>
                  </span>
                </th>
              ))}
              <th scope="col" className="w-24 px-3 py-2 font-medium">
                {t("gap")}
              </th>
            </tr>
          </thead>
          <tbody>
            {packs.map((pack) => (
              <PackRow
                key={pack.key}
                pack={pack}
                columns={columns}
                zone={zone}
                open={open === pack.key}
                onToggle={() => setOpen((key) => (key === pack.key ? null : pack.key))}
              />
            ))}
          </tbody>
        </table>
      </div>

      {!expanded && region.packs.length > FIRST_PACKS ? (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-brand-primary hover:bg-surface-neutral"
        >
          {showAll ? t("show_less") : t("show_all_packs", { count: region.packs.length })}
          <ChevronDown className={cn("size-4 transition-transform", showAll && "rotate-180")} />
        </button>
      ) : null}
    </section>
  );
}

function PackRow({
  pack,
  columns,
  zone,
  open,
  onToggle,
}: {
  pack: ComparePack;
  columns: CompareProvider[];
  zone: ZonePricing | null;
  open: boolean;
  onToggle: () => void;
}) {
  const t = useTranslations("Compare");
  const format = useFormatter();
  const compared = pack.providerIds.length > 1;
  const best = pack.offers.find(
    (offer) =>
      columns.some((p) => p.id === offer.providerId && p.isActive) &&
      offer.inStock &&
      offer.priceUsd !== null,
  );
  const gap =
    compared && pack.bestPriceUsd && pack.highestPriceUsd && pack.highestPriceUsd > pack.bestPriceUsd
      ? (pack.highestPriceUsd - pack.bestPriceUsd) / pack.highestPriceUsd
      : null;
  const cell = "border-t border-border-default px-3 py-2.5 align-middle";

  return (
    <Fragment>
      <tr className={cn("group", open && "bg-surface-neutral/50")}>
        <th scope="row" className={cn(cell, "text-start font-normal")}>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="flex w-full items-center gap-3 text-start"
          >
            <ChevronDown
              className={cn("size-4 shrink-0 text-weaker transition-transform", open && "rotate-180")}
              aria-hidden
            />
            <ItemImage src={pack.imageUrl} alt="" className="size-9" />
            <span className="min-w-0">
              <span
                dir="auto"
                className="block truncate text-start font-semibold text-strong group-hover:text-brand-primary"
                title={pack.title}
              >
                {pack.title}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-weaker">
                {pack.game ? <span className="max-w-48 truncate">{pack.game}</span> : null}
                <span className="rounded bg-brand-primary-weakest px-1.5 font-medium text-brand-primary">
                  {t(pack.kind === "topup" ? "kinds.topups" : "kinds.gift_cards")}
                </span>
              </span>
            </span>
          </button>
        </th>

        {columns.map((provider) => {
          const offers = pack.offers.filter((o) => o.providerId === provider.id);
          const offer = offers[0];
          if (!offer) {
            return (
              <td key={provider.id} className={cn(cell, "text-center text-weakest")}>
                —
              </td>
            );
          }
          const isBest = compared && offer === best && offer.inStock && offer.priceUsd !== null;
          const diff =
            compared && offer.priceUsd !== null && pack.bestPriceUsd
              ? offer.priceUsd / pack.bestPriceUsd - 1
              : null;
          const lowerQuote =
            provider.isActive &&
            offer.region !== "UNKNOWN" &&
            offer.inStock === null &&
            diff !== null &&
            diff < -0.00005;
          return (
            <td key={provider.id} className={cell}>
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-center",
                  isBest && "bg-brand-secondary-weakest ring-1 ring-brand-secondary-strong",
                  lowerQuote && "bg-brand-secondary-weakest",
                  offer.inStock === false && "opacity-60",
                )}
              >
                <OfferPrice offer={offer} zone={zone} />
                <span className="flex items-center gap-1 text-[11px]">
                  {isBest ? (
                    <span className="inline-flex items-center gap-0.5 rounded bg-brand-secondary-strong px-1 font-bold text-on-cta">
                      <Trophy className="size-3" />
                      {t("cheapest")}
                    </span>
                  ) : offer.region === "UNKNOWN" ? (
                    <span className="font-medium text-weaker">{t("region_unconfirmed")}</span>
                  ) : offer.inStock === null ? (
                    <span className={cn("text-weaker", lowerQuote && "font-semibold text-strong")}>
                      {lowerQuote
                        ? t("lower_live_quote", {
                            saving: format.number(Math.abs(diff ?? 0), {
                              style: "percent",
                              maximumFractionDigits: 2,
                            }),
                          })
                        : t("stock_unreported")}
                    </span>
                  ) : offer.inStock === false ? (
                    <span className="font-semibold text-error">{t("out_of_stock")}</span>
                  ) : diff !== null && diff >= 0.0005 ? (
                    <span dir="ltr" className="font-semibold text-error">
                      +{format.number(diff, { style: "percent", maximumFractionDigits: 1 })}
                    </span>
                  ) : null}
                  {offers.length > 1 ? (
                    <span className="rounded bg-surface-neutral px-1 text-weaker" title={t("more_offers")}>
                      +{offers.length - 1}
                    </span>
                  ) : null}
                </span>
              </div>
            </td>
          );
        })}

        <td className={cn(cell, "text-center")}>
          {gap !== null && gap >= 0.0005 ? (
            <span
              dir="ltr"
              className="rounded-md bg-surface-neutral px-1.5 py-0.5 text-xs font-bold text-strong"
            >
              {format.number(gap, { style: "percent", maximumFractionDigits: 1 })}
            </span>
          ) : (
            <span className="text-weakest">—</span>
          )}
        </td>
      </tr>

      {/* Each provider's own listing, to check it's the same pack */}
      {open ? (
        <tr className="bg-surface-neutral/50">
          <td colSpan={columns.length + 2} className="px-3 pb-3">
            <ul className="flex flex-col divide-y divide-border-default overflow-hidden rounded-xl border border-border-default bg-surface-raised">
              {pack.offers.map((offer) => {
                const provider = columns.find((p) => p.id === offer.providerId);
                return (
                  <li
                    key={offer.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 text-xs"
                  >
                    <span className="flex w-32 items-center gap-1.5 font-semibold text-strong">
                      <ProviderAvatar name={provider?.name ?? "?"} className="size-5 text-[10px]" />
                      {provider?.name}
                    </span>
                    <span
                      dir="auto"
                      className="min-w-0 flex-1 truncate text-start text-sm text-strong"
                      title={offer.name}
                    >
                      {offer.name}
                    </span>
                    <span className="flex items-center gap-1 text-weaker">
                      {t("sku")}:
                      <span dir="ltr" className="max-w-56 truncate font-mono">
                        {offer.providerSku}
                      </span>
                      <CopyButton
                        value={offer.providerSku}
                        ariaLabel={t("copy_sku")}
                        title={t("copy_sku")}
                        className="size-6"
                      />
                    </span>
                    {offer.needsPlayerId ? <span className="text-weaker">{t("needs_player_id")}</span> : null}
                    {offer.needsServerId ? <span className="text-weaker">{t("needs_server_id")}</span> : null}
                    <StockBadge inStock={offer.inStock} quantity={offer.stockQuantity} />
                    <span className="w-28 text-end">
                      <OfferPrice offer={offer} zone={zone} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </td>
        </tr>
      ) : null}
    </Fragment>
  );
}

/** The price in the zone's currency (e.g. EGP), with the provider's own price under it */
function OfferPrice({ offer, zone }: { offer: CompareOffer; zone: ZonePricing | null }) {
  const converted =
    offer.price !== null && offer.currency && zone
      ? convertCurrency(Number(offer.price), offer.currency, zone.currency, zone.rates)
      : null;

  if (converted === null || !zone) {
    return (
      <span className="font-bold text-strong">
        <Money amount={offer.price} currency={offer.currency} />
      </span>
    );
  }
  return (
    <span className="flex flex-col">
      <span className="font-bold leading-tight text-strong">
        <Money amount={converted} currency={zone.currency} maximumFractionDigits={2} />
      </span>
      <span className="text-[11px] text-weaker">
        <Money amount={offer.price} currency={offer.currency} />
      </span>
    </span>
  );
}
