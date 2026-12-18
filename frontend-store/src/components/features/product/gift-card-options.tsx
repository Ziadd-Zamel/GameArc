"use client";

import * as React from "react";
import Image from "next/image";
import { TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { RegionMark } from "@/components/features/catalogue/region";
import {
  OptionBadge,
  OptionGrid,
  OptionCard,
  PriceBand,
  isOff,
  type OptionForce,
} from "@/components/features/product/package-options";
import type { Artwork } from "@/components/features/types";
import { Alert } from "@/components/ui/alert";
import { SearchableSelect } from "@/components/ui/combobox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { FaceValue } from "@/components/features/catalogue/price";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

/*
 * Gift card choosing (from the old commerce kit):
 *  - GiftDenominationCards: the amounts of one region as option cards (the same card as the top-up packages): the
 *    finished card picture for that amount, the face value, and the price band.
 *  - RegionSelect: the kit Select with a flag and the currency on each row; the kit SearchableSelect once the list is
 *    long. A single region needs no choice: it is chosen for the customer and shown as one line.
 *  - GiftCardOptions: region first, then its amounts. Changing region keeps the chosen amount only when the new region
 *    sells it; otherwise the choice is cleared and the customer is told why.
 * `note` is the product's own compatibility rule (e.g. the account region must match). It is never worked out from
 * where the customer is.
 */
type GiftDenomination = {
  id: string;
  /** Face value in the card's own currency (10 → $10). */
  face: number;
  price: number;
  compareAtPrice?: number | null;
  badge?: PackageBadge | null;
  inStock: boolean;
  /** Listed for this product but not sold in the chosen region. */
  unavailable?: boolean;
  /**
   * The finished card for exactly this amount and region (5:7). Without one the card shows a plain tile: the
   * product's template, with its "$00" and "FLAG" placeholders, is never shown to customers.
   */
  art?: Artwork | null;
};

function GiftDenominationCards({
  label,
  brand,
  region,
  currency,
  options,
  value,
  onValueChange,
  loading,
  force,
}: {
  label: React.ReactNode;
  brand: string;
  region: { code: string; name: string };
  /** ISO 4217 code of the face value (USD, EUR, GBP, SAR, AED…). */
  currency: string;
  options: GiftDenomination[];
  value?: string;
  onValueChange?: (v: string) => void;
  loading?: boolean;
  force?: OptionForce;
}) {
  const t = useTranslations("Store");
  const id = React.useId();
  const media = "mx-auto mb-2 block aspect-[5/7] w-[64%]";
  return (
    <OptionGrid
      label={label}
      value={value}
      onValueChange={onValueChange}
      loading={loading}
      loadingLabel={t("loadingDenoms")}
      count={Math.max(options.length, 4)}
      skeleton={
        <>
          <span className="h-6" />
          <Skeleton className={`${media} rounded-[6px]`} />
          <span className="flex h-10 items-center justify-center pb-2.5">
            <Skeleton className="h-5 w-[46%]" />
          </span>
          <Skeleton className="mx-[-9px] mt-auto mb-px h-10 rounded-t-none rounded-b-[13px]" />
        </>
      }
    >
      {options.map((o) => {
        const oid = `${id}-${o.id}`;
        const off = isOff(o);
        return (
          <OptionCard
            key={o.id}
            id={oid}
            value={o.id}
            checked={value === o.id}
            disabled={off}
            force={force?.value === o.id ? force.state : undefined}
            badge={off ? null : <OptionBadge badge={o.badge} />}
            media={
              <span
                aria-hidden
                className={`${media} group-data-disabled/opt:opacity-55 group-data-disabled/opt:grayscale`}
              >
                {o.art ? (
                  <Image
                    src={o.art.src}
                    alt=""
                    width={o.art.width}
                    height={o.art.height}
                    sizes="(min-width: 640px) 120px, 32vw"
                    className="block size-full rounded-[6px] object-contain shadow-[0_2px_4px_rgb(11_31_61/0.12),0_10px_18px_-8px_rgb(11_31_61/0.3)]"
                  />
                ) : (
                  <span className="flex size-full flex-col items-center justify-center gap-2 rounded-[8px] bg-hover p-2.5 shadow-[inset_0_0_0_1px_var(--line-subtle)] group-data-checked/opt:bg-surface">
                    <RegionMark code={region.code} className="h-[22px] w-[30px]" />
                    <span
                      dir="auto"
                      className="line-clamp-3 text-[12px] leading-[1.4] font-semibold text-fg-muted"
                    >
                      {brand}
                    </span>
                  </span>
                )}
              </span>
            }
            band={<PriceBand id={`${oid}-price`} option={o} price={o.price} was={o.compareAtPrice} />}
          >
            <span className="sr-only">
              {brand}, {t("faceLabel")}{" "}
            </span>
            <span className="flex h-[30px] max-w-full items-center justify-center group-data-disabled/opt:text-[#6b778a]">
              <FaceValue
                value={o.face}
                currency={currency}
                size="lg"
                className="truncate font-heading text-[22px] leading-[1.2] @max-[439px]/opt:text-[20px]"
              />
            </span>
          </OptionCard>
        );
      })}
    </OptionGrid>
  );
}

type RegionOption = {
  /** The catalogue's region code: ISO alpha-2 (US) or an area code (EU, MENA, GLB). */
  code: string;
  name: string;
  /** Face value currency, when it matters to the customer (gift cards). */
  currency?: string;
  available: boolean;
  /** Why it can't be chosen, when the catalogue knows. */
  reason?: string;
};

/** The kit fields sit on a tinted surface. */
function Surface({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[14px] bg-hover px-4 py-3.5 max-[479px]:p-3">{children}</div>;
}

function Note({ id, children }: { id: string; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <FieldDescription id={id} data-tone="warning">
      <TriangleAlertIcon aria-hidden />
      <span>{children}</span>
    </FieldDescription>
  );
}

function RegionSelect({
  regions,
  value,
  onValueChange,
  note,
  loading,
  searchFrom = 9,
  label,
}: {
  regions: RegionOption[];
  value?: string;
  onValueChange: (code: string) => void;
  note?: React.ReactNode;
  loading?: boolean;
  /** Lists this long or longer get a search box. */
  searchFrom?: number;
  label?: string;
}) {
  const t = useTranslations("Store");
  const id = React.useId();
  const title = label ?? t("region");
  const noteId = note ? `${id}-note` : undefined;

  if (loading || regions.length !== 1) {
    const searchable = !loading && regions.length >= searchFrom;
    return (
      <Surface>
        <Field>
          <FieldLabel htmlFor={id}>{title}</FieldLabel>
          {searchable ? (
            <SearchableSelect
              id={id}
              placeholder={t("regionPlaceholder")}
              searchPlaceholder={t("regionSearch")}
              groups={[
                {
                  items: regions.map((r) => ({
                    value: r.code,
                    label: r.name,
                    meta: r.available ? r.currency : (r.reason ?? t("unavailable")),
                    disabled: !r.available,
                    keywords: `${r.code} ${r.currency ?? ""}`,
                  })),
                },
              ]}
              value={value}
              onValueChange={onValueChange}
              texts={{ empty: (q) => t("regionEmpty", { q }), listLabel: t("regionList") }}
            />
          ) : (
            <Select value={value ?? ""} onValueChange={onValueChange} disabled={loading}>
              <SelectTrigger id={id} aria-describedby={noteId}>
                <SelectValue placeholder={loading ? t("loadingRegions") : t("regionPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {regions.map((r) => (
                  <SelectItem key={r.code} value={r.code} disabled={!r.available}>
                    <RegionMark code={r.code} className="h-[14px] w-[19px]" />
                    <span className="min-w-0 flex-1 truncate">{r.name}</span>
                    {r.available ? (
                      r.currency ? (
                        <span className="ms-auto text-[13px] font-semibold text-fg-muted">{r.currency}</span>
                      ) : null
                    ) : (
                      <span className="ms-auto text-[12px] text-fg-muted">
                        {r.reason ?? t("unavailable")}
                      </span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Note id={`${id}-note`}>{note}</Note>
        </Field>
      </Surface>
    );
  }

  const r = regions[0];
  return (
    <Surface>
      <Field>
        <span className="text-[15px] font-semibold text-fg-strong">{title}</span>
        <p className="flex min-h-[52px] items-center gap-2.5 rounded-full bg-white/60 px-[18px] text-[16px] font-medium text-fg-strong dark:bg-surface">
          <RegionMark code={r.code} className="h-[14px] w-[19px]" />
          <span className="sr-only">{t("regionOnly")} </span>
          <span className="min-w-0 flex-1">{r.name}</span>
          {r.currency ? <span className="text-[13px] font-semibold text-fg-muted">{r.currency}</span> : null}
        </p>
        <Note id={`${id}-note`}>{note}</Note>
      </Field>
    </Surface>
  );
}

function GiftCardOptions({
  brand,
  regions,
  amounts,
  defaultRegion,
  note,
  amountLabel,
  onChange,
}: {
  brand: string;
  regions: RegionOption[];
  /** Per region code: its face value currency and its amounts. */
  amounts: Record<string, { currency: string; options: GiftDenomination[] }>;
  defaultRegion?: string;
  note?: React.ReactNode;
  amountLabel: string;
  onChange?: (v: { region?: string; amount?: string }) => void;
}) {
  const t = useTranslations("Store");
  const only = regions.length === 1 ? regions[0].code : undefined;
  const [region, setRegion] = React.useState(only ?? defaultRegion);
  const [amount, setAmount] = React.useState<string>();
  const [cleared, setCleared] = React.useState(false);
  const current = region ? amounts[region] : undefined;
  const r = regions.find((g) => g.code === region);

  const pickRegion = (code: string) => {
    const next = amounts[code]?.options.find((o) => o.id === amount);
    const keep = !!next && !isOff(next);
    setRegion(code);
    setCleared(!!amount && !keep);
    if (!keep) setAmount(undefined);
    onChange?.({ region: code, amount: keep ? amount : undefined });
  };
  const pickAmount = (v: string) => {
    setAmount(v);
    setCleared(false);
    onChange?.({ region, amount: v });
  };

  return (
    <div className="flex flex-col gap-4">
      <RegionSelect regions={regions} value={region} onValueChange={pickRegion} note={note} />
      {cleared ? <Alert tone="warning" title={t("denomCleared")} /> : null}
      {current && r ? (
        <GiftDenominationCards
          label={amountLabel}
          brand={brand}
          region={r}
          currency={current.currency}
          options={current.options}
          value={amount}
          onValueChange={pickAmount}
        />
      ) : null}
    </div>
  );
}

export { GiftCardOptions, GiftDenominationCards, RegionSelect };
export type { GiftDenomination, RegionOption };
