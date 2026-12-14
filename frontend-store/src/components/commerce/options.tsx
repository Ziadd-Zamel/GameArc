"use client";

import {
  CalendarClock,
  CircleSlash,
  Clock3,
  Flame,
  PackageX,
  Sparkles,
  Ticket,
  TrendingUp,
} from "lucide-react";
import Image from "next/image";
import { RadioGroup as RadioP } from "radix-ui";
import { useCallback, useEffect, useId, useState, type ReactNode } from "react";
import { Badge, PromoBadge } from "@/components/ds/badge";
import { IconBox } from "@/components/ds/display";
import { FieldMessage, TextField } from "@/components/ds/field";
import { Alert } from "@/components/ds/feedback";
import {
  PlayerIdSteps,
  ResponsivePopover,
  type PlayerIdGuideConfig,
} from "@/components/ds/float";
import { SearchableSelect } from "@/components/ds/picker";
import {
  GameIdField,
  type GameIdConfig,
  type GameIdState,
  type GameIdTexts,
  type LookupResult,
} from "@/components/ds/player-id";
import { Select, type SelectOption } from "@/components/ds/select";
import { Loading } from "@/components/ds/status";
import { RegionMark } from "./flags";
import {
  AmountPackages,
  ListPackages,
  ListPackagesSkeleton,
  type PackageGroup,
} from "./package-layouts";
import { formatNumber, useCommerce } from "./i18n";
import { FaceValue, Price } from "./price";
import type { Artwork, PackageBadge, PackageOption } from "./types";

/*
 * Product page option components, built on the locked kit:
 *  - the selection indicator is the kit radio (`.ds-radio`); selection is a royal ring on the royal tint, as on
 *    the kit's radio cards; badges are the kit `Badge` / `PromoBadge`; prices are the commerce `Price`;
 *  - the region selector IS the kit `Select` (or `SearchableSelect` for long lists);
 *  - the account panel IS the kit `GameIdField`, `TextField` and `Select`, on the kit's tinted input surface,
 *    with the kit `ResponsivePopover` (a bottom sheet on phones) for the Player ID guide.
 * Top-up packages and gift card amounts share one option card: the same frame, badge row, indicator and
 * full-width price band; only the artwork and the "what you get" block differ.
 */

/** Review-only: show a state without interacting. */
export type OptionForce = {
  value: string;
  state: "hover" | "focus" | "pressed";
};

const TEXT = {
  ar: {
    gift: "هدية",
    notHere: "غير متاح في هذه المنطقة",
    loadingPacks: "جارٍ تحميل الباقات",
    loadingDenoms: "جارٍ تحميل الفئات",
    loadingRegions: "جارٍ تحميل المناطق…",
    region: "المنطقة",
    regionOnly: "متاح في",
    regionPlaceholder: "اختر المنطقة",
    regionSearch: "ابحث عن دولة أو منطقة",
    regionList: "المناطق",
    regionEmpty: (q: string) => `لا توجد منطقة تطابق «${q}»`,
    denomCleared:
      "الفئة التي اخترتها غير متاحة في هذه المنطقة، فألغينا اختيارها. اختر فئة أخرى.",
    faceLabel: "قيمة البطاقة",
    close: "إغلاق",
    format: "الصيغة:",
  },
  en: {
    gift: "bonus",
    notHere: "Not available in this region",
    loadingPacks: "Loading packages",
    loadingDenoms: "Loading amounts",
    loadingRegions: "Loading regions…",
    region: "Region",
    regionOnly: "Available in",
    regionPlaceholder: "Choose a region",
    regionSearch: "Search for a country or region",
    regionList: "Regions",
    regionEmpty: (q: string) => `No region matches “${q}”`,
    denomCleared:
      "The amount you chose isn't sold in this region, so we cleared it. Please choose another.",
    faceLabel: "card value",
    close: "Close",
    format: "Format:",
  },
};
const useText = () => TEXT[useCommerce().locale];

/* ------------------------------------------------ Shared option card ------------------------------------------------ */

const BADGE_ICON: Record<PackageBadge, typeof Flame> = {
  HOT: Flame,
  POPULAR: TrendingUp,
  NEW: Sparkles,
  LIMITED: Clock3,
};

/** One promo badge at most: the catalogue's own badge first, then the computed "best value". Lime only. */
function OptionBadge({
  badge,
  bestValue,
}: {
  badge?: PackageBadge | null;
  bestValue?: boolean;
}) {
  const { t } = useCommerce();
  if (badge) {
    const Icon = BADGE_ICON[badge];
    return (
      <Badge
        tone="brand"
        variant="solid"
        size="sm"
        icon={<Icon aria-hidden="true" />}
      >
        {t.badge[badge]}
      </Badge>
    );
  }
  if (bestValue)
    return (
      <PromoBadge kind="offer" size="sm">
        {t.bestValue}
      </PromoBadge>
    );
  return null;
}

type Availability = { inStock: boolean; unavailable?: boolean };
const isOff = (o: Availability) => !o.inStock || !!o.unavailable;

/** Full-width price band at the bottom of every option card. "Out of stock" and "not sold here" read differently. */
function PriceBand({
  id,
  price,
  was,
  option,
}: {
  id: string;
  price: number;
  was?: number | null;
  option: Availability;
}) {
  const { t } = useCommerce();
  const x = useText();
  if (option.unavailable)
    return (
      <span id={id} className="opt-band" data-status="na">
        <CircleSlash aria-hidden="true" />
        {x.notHere}
      </span>
    );
  if (!option.inStock)
    return (
      <span id={id} className="opt-band" data-status="out">
        <PackageX aria-hidden="true" />
        {t.outOfStock}
      </span>
    );
  return (
    <span id={id} className="opt-band">
      <Price amount={price} was={was} size="sm" />
    </span>
  );
}

function OptionCard({
  id,
  value,
  kind,
  checked,
  disabled,
  force,
  badge,
  media,
  band,
  children,
}: {
  id: string;
  value: string;
  kind: "pack" | "denom";
  checked: boolean;
  disabled: boolean;
  force?: OptionForce["state"];
  badge: ReactNode;
  media: ReactNode;
  band: ReactNode;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className="opt-card"
      data-kind={kind}
      data-checked={checked || undefined}
      data-disabled={disabled || undefined}
      data-force={force}
    >
      <span className="opt-card__top">
        <span className="opt-card__badge">{badge}</span>
        <RadioP.Item
          id={id}
          value={value}
          disabled={disabled}
          className="ds-radio"
          aria-labelledby={`${id}-what ${id}-price`}
        >
          <RadioP.Indicator className="ds-radio__dot" />
        </RadioP.Item>
      </span>
      {media}
      <span id={`${id}-what`} className="opt-card__what">
        {children}
      </span>
      {band}
    </label>
  );
}

function OptionGroup({
  label,
  kind,
  value,
  onValueChange,
  loadingLabel,
  loading,
  count,
  art,
  skeleton,
  children,
}: {
  label: ReactNode;
  kind: "pack" | "denom";
  value?: string;
  onValueChange?: (v: string) => void;
  loadingLabel: string;
  loading?: boolean;
  count: number;
  art?: boolean;
  skeleton: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const { dir } = useCommerce();
  return (
    <div className="ds-fieldset opt-group">
      <span id={`${id}-l`} className="ds-label">
        {label}
      </span>
      {loading ? (
        <Loading label={loadingLabel}>
          <div
            className="opt-grid"
            data-kind={kind}
            data-art={art ? "" : undefined}
          >
            {Array.from({ length: count }, (_, i) => (
              <div
                key={i}
                className="opt-card"
                data-kind={kind}
                data-skeleton
                aria-hidden="true"
              >
                {skeleton}
              </div>
            ))}
          </div>
        </Loading>
      ) : (
        <RadioP.Root
          value={value ?? ""}
          onValueChange={onValueChange}
          dir={dir}
          loop
          aria-labelledby={`${id}-l`}
          className="opt-grid"
          data-kind={kind}
          data-art={art ? "" : undefined}
        >
          {children}
        </RadioP.Root>
      )}
    </div>
  );
}

/* ------------------------------------------------ 1. Top-up packages ------------------------------------------------ */

/**
 * The game's currency artwork, supplied per game as four transparent images. A package uses its own picture
 * first, then small / medium / large by where it sits in its group, then the currency icon. The game's app icon
 * is never used here. With no currency art at all, the cards drop the art row (same layout across the grid).
 */
export type CurrencyArt = {
  icon?: Artwork | null;
  small?: Artwork | null;
  medium?: Artwork | null;
  large?: Artwork | null;
};

function packageArt(
  option: PackageOption,
  rank: number,
  of: number,
  art?: CurrencyArt,
) {
  if (option.art) return option.art;
  // Memberships, passes and subscriptions are not an amount of currency: never the currency picture.
  if (!art || !option.units) return null;
  const pos = rank < 0 || of < 2 ? 0 : rank / (of - 1);
  const tier = pos < 1 / 3 ? "small" : pos < 2 / 3 ? "medium" : "large";
  return art[tier] ?? art.icon ?? null;
}

/** "600 + 60 bonus" from the catalogue's total (`units`) and its free part (`bonusUnits`): never added twice. */
function BonusLine({ option }: { option: PackageOption }) {
  const x = useText();
  const total = option.units ?? null;
  const bonus = option.bonusUnits ?? null;
  if (total !== null && bonus) {
    return (
      <span className="opt-pack__sub">
        <bdi dir="ltr" className="opt-pack__base">
          {formatNumber(total - bonus)}
        </bdi>
        <span className="opt-bonus">
          <bdi dir="ltr">+{formatNumber(bonus)}</bdi> {x.gift}
        </span>
      </span>
    );
  }
  if (option.bonusText)
    return (
      <span className="opt-pack__sub">
        <span className="opt-bonus" dir="auto">
          {option.bonusText}
        </span>
      </span>
    );
  if (option.duration)
    return (
      <span className="opt-pack__sub" dir="auto">
        {option.duration}
      </span>
    );
  return <span className="opt-pack__sub" data-empty aria-hidden="true" />;
}

function CardPackages({
  label,
  packages,
  currencyArt,
  value,
  onValueChange,
  loading,
  force,
}: {
  label: ReactNode;
  packages: PackageOption[];
  currencyArt?: CurrencyArt;
  value?: string;
  onValueChange?: (v: string) => void;
  loading?: boolean;
  force?: OptionForce;
}) {
  const x = useText();
  const id = useId();
  const sized = packages
    .filter((p) => p.units)
    .sort((a, b) => a.units! - b.units!);
  const arts = packages.map((p) =>
    packageArt(p, sized.indexOf(p), sized.length, currencyArt),
  );
  const hasArt = arts.some(Boolean);
  return (
    <OptionGroup
      label={label}
      kind="pack"
      value={value}
      onValueChange={onValueChange}
      loading={loading}
      loadingLabel={x.loadingPacks}
      count={Math.max(packages.length, 4)}
      art={hasArt}
      skeleton={
        <>
          <span className="opt-card__top" />
          {hasArt ? <span className="opt-pack__art ds-skel" /> : null}
          <span className="opt-card__what">
            <span className="opt-pack__qty">
              <span className="ds-skel" style={{ width: "58%", height: 22 }} />
            </span>
            <span className="opt-pack__sub">
              <span className="ds-skel" style={{ width: "44%", height: 12 }} />
            </span>
          </span>
          <span className="opt-band ds-skel" />
        </>
      }
    >
      {packages.map((p, i) => {
        const oid = `${id}-${p.id}`;
        const art = arts[i];
        return (
          <OptionCard
            key={p.id}
            id={oid}
            value={p.id}
            kind="pack"
            checked={value === p.id}
            disabled={isOff(p)}
            force={force?.value === p.id ? force.state : undefined}
            badge={
              isOff(p) ? null : (
                <OptionBadge badge={p.badge} bestValue={p.bestValue} />
              )
            }
            media={
              hasArt ? (
                <span className="opt-pack__art" aria-hidden="true">
                  {art ? (
                    <Image
                      src={art.src}
                      alt=""
                      width={art.width}
                      height={art.height}
                      sizes="88px"
                    />
                  ) : !p.units ? (
                    <IconBox tone="neutral" size="lg" round>
                      {p.duration ? <CalendarClock /> : <Ticket />}
                    </IconBox>
                  ) : null}
                </span>
              ) : null
            }
            band={
              <PriceBand
                id={`${oid}-price`}
                price={p.price}
                was={p.compareAtPrice}
                option={p}
              />
            }
          >
            <span className="opt-pack__qty">
              {p.units ? (
                <>
                  <bdi dir="ltr" className="opt-pack__num">
                    {formatNumber(p.units)}
                  </bdi>
                  {p.unit ? (
                    <span className="opt-pack__unit">{p.unit}</span>
                  ) : null}
                </>
              ) : (
                <span className="opt-pack__name" dir="auto">
                  {p.name}
                </span>
              )}
            </span>
            <BonusLine option={p} />
          </OptionCard>
        );
      })}
    </OptionGroup>
  );
}

/**
 * PackageOptions: the one package chooser (a radio group), in every approved appearance.
 * - "card" (default, approved 2026-12-14, §9.5): option cards with the kit radio, one badge, the currency art
 *   (`currencyArt`) or the package's own picture, what you get, and a full-width price band.
 * - "amount" / "amount-row": the product page tiles (layout D): the amount alone (or beside its picture) with the
 *   price under it, and a group switch when there are several groups. Styles: pdp.css.
 * - "tile" / "row" / "chip": the phase 2 layouts (kept): tiles with small art, one option per row, dense chips.
 *   Styles: commerce.css.
 * Give `packages` (one list) or `groups` (titled lists). Unavailable packages stay visible and are skipped.
 */
export type PackageOptionsVariant =
  "card" | "amount" | "amount-row" | "tile" | "row" | "chip";
export type { PackageGroup };

export function PackageOptions({
  variant = "card",
  label,
  packages,
  groups,
  value,
  defaultValue,
  onValueChange,
  loading,
  force,
  currencyArt,
  columns,
  wide,
}: {
  variant?: PackageOptionsVariant;
  /** The group's accessible name (and visible heading on "card"). */
  label: ReactNode;
  packages?: PackageOption[];
  groups?: PackageGroup[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  /** Prices still loading ("card", "tile", "row", "chip"). */
  loading?: boolean;
  /** Review pages only. */
  force?: OptionForce;
  /** card: the game's currency art, picked by each package's place in its group. */
  currencyArt?: CurrencyArt;
  /** tile, row, chip: columns per width. */
  columns?: { base?: number; md?: number; lg?: number };
  /** amount, amount-row: the wider grid. */
  wide?: boolean;
}) {
  const list = packages ?? groups?.flatMap((g) => g.options) ?? [];
  const grouped = groups ?? [{ id: "all", options: list }];
  if (variant === "amount" || variant === "amount-row")
    return (
      <AmountPackages
        groups={grouped}
        value={value}
        onValueChange={onValueChange}
        columns={wide ? "wide" : undefined}
        tiles={variant === "amount" ? "stack" : "row"}
      />
    );
  if (variant === "tile" || variant === "row" || variant === "chip")
    return (
      <ListPackages
        label={label}
        composition={variant}
        groups={grouped}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        loading={loading}
        force={force ? { id: force.value, state: force.state } : undefined}
        columns={columns}
      />
    );
  return (
    <CardPackages
      label={label}
      packages={list}
      currencyArt={currencyArt}
      value={value}
      onValueChange={onValueChange}
      loading={loading}
      force={force}
    />
  );
}

/** Loading placeholder for the "tile", "row" and "chip" layouts, with the real grid's footprint. ("card" has `loading`.) */
export function PackageOptionsSkeleton({
  count = 6,
  variant = "tile",
}: {
  count?: number;
  variant?: "tile" | "row" | "chip";
}) {
  return <ListPackagesSkeleton count={count} composition={variant} />;
}

/* ------------------------------------------------ 2. Gift card amounts ------------------------------------------------ */

export type GiftDenomination = {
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

export function GiftDenominationCards({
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
  label: ReactNode;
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
  const x = useText();
  const id = useId();
  return (
    <OptionGroup
      label={label}
      kind="denom"
      value={value}
      onValueChange={onValueChange}
      loading={loading}
      loadingLabel={x.loadingDenoms}
      count={Math.max(options.length, 4)}
      art
      skeleton={
        <>
          <span className="opt-card__top" />
          <span className="opt-denom__media ds-skel" />
          <span className="opt-card__what">
            <span className="opt-denom__face">
              <span className="ds-skel" style={{ width: "46%", height: 20 }} />
            </span>
          </span>
          <span className="opt-band ds-skel" />
        </>
      }
    >
      {options.map((o) => {
        const oid = `${id}-${o.id}`;
        return (
          <OptionCard
            key={o.id}
            id={oid}
            value={o.id}
            kind="denom"
            checked={value === o.id}
            disabled={isOff(o)}
            force={force?.value === o.id ? force.state : undefined}
            badge={isOff(o) ? null : <OptionBadge badge={o.badge} />}
            media={
              <span
                className="opt-denom__media"
                data-fallback={o.art ? undefined : ""}
                aria-hidden="true"
              >
                {o.art ? (
                  <Image
                    src={o.art.src}
                    alt=""
                    width={o.art.width}
                    height={o.art.height}
                    sizes="(min-width: 640px) 120px, 32vw"
                  />
                ) : (
                  <>
                    <RegionMark code={region.code} />
                    <span className="opt-denom__brand" dir="auto">
                      {brand}
                    </span>
                  </>
                )}
              </span>
            }
            band={
              <PriceBand
                id={`${oid}-price`}
                price={o.price}
                was={o.compareAtPrice}
                option={o}
              />
            }
          >
            <span className="ds-sr">
              {brand}, {x.faceLabel}{" "}
            </span>
            <span className="opt-denom__face">
              <FaceValue value={o.face} currency={currency} size="lg" />
            </span>
          </OptionCard>
        );
      })}
    </OptionGroup>
  );
}

/* ------------------------------------------------ 3. Region selector ------------------------------------------------ */

export type RegionOption = {
  /** The catalogue's region code: ISO alpha-2 (US) or an area code (EU, MENA, GLB). */
  code: string;
  name: string;
  /** Face value currency, when it matters to the customer (gift cards). */
  currency?: string;
  available: boolean;
  /** Why it can't be chosen, when the catalogue knows. */
  reason?: string;
};

/**
 * The kit `Select`, with a flag (or globe) and the currency on each row; the kit `SearchableSelect` once the list
 * is long. A single region needs no choice: it is selected for the customer and shown as one line.
 * `note` is the product's own compatibility rule (e.g. the account region must match). It is never worked out
 * from where the customer is.
 */
export function RegionSelect({
  regions,
  value,
  onValueChange,
  note,
  loading,
  searchFrom = 9,
  label,
  previewOpen,
}: {
  regions: RegionOption[];
  value?: string;
  onValueChange: (code: string) => void;
  note?: ReactNode;
  loading?: boolean;
  /** Lists this long or longer get a search box. */
  searchFrom?: number;
  label?: string;
  /** Review-only: draw the searchable menu open, in the page flow. */
  previewOpen?: boolean;
}) {
  const x = useText();
  const { t } = useCommerce();
  const id = useId();
  const title = label ?? x.region;
  if (loading)
    return (
      <FieldSurface>
        <Select
          label={title}
          placeholder={x.loadingRegions}
          groups={[{ options: [] }]}
          disabled
          warning={note}
        />
      </FieldSurface>
    );

  if (regions.length === 1) {
    const r = regions[0];
    return (
      <FieldSurface>
        <div className="ds-field opt-region-one">
          <div className="ds-field__head">
            <span className="ds-label">{title}</span>
          </div>
          <p className="opt-region-one__line">
            <span className="ds-menu__icon">
              <RegionMark code={r.code} />
            </span>
            <span className="ds-sr">{x.regionOnly} </span>
            <span className="opt-region-one__name">{r.name}</span>
            {r.currency ? (
              <span className="ds-menu__meta">{r.currency}</span>
            ) : null}
          </p>
          {note ? <FieldMessage id={`${id}-msg`} warning={note} /> : null}
        </div>
      </FieldSurface>
    );
  }

  const options: SelectOption[] = regions.map((r) => ({
    value: r.code,
    label: r.name,
    meta: r.available ? r.currency : undefined,
    tag: r.available ? undefined : (r.reason ?? t.unavailable),
    disabled: !r.available,
    keywords: `${r.code} ${r.currency ?? ""}`,
    icon: <RegionMark code={r.code} />,
  }));
  const groups = [{ options }];
  return (
    <FieldSurface>
      {regions.length >= searchFrom || previewOpen ? (
        <SearchableSelect
          staticOpen={previewOpen}
          label={title}
          placeholder={x.regionPlaceholder}
          searchPlaceholder={x.regionSearch}
          groups={groups}
          value={value}
          onValueChange={onValueChange}
          warning={note}
          texts={{ empty: x.regionEmpty, listLabel: x.regionList }}
        />
      ) : (
        <Select
          label={title}
          placeholder={x.regionPlaceholder}
          groups={groups}
          value={value}
          onValueChange={onValueChange}
          warning={note}
        />
      )}
    </FieldSurface>
  );
}

/** Kit fields are white with no resting border, so they sit on the kit's tinted surface. */
function FieldSurface({ children }: { children: ReactNode }) {
  return (
    <div className="opt-surface ds-surface" data-tone="inset">
      {children}
    </div>
  );
}

/* ------------------------------------------------ Gift card options: region → amounts ------------------------------------------------ */

/**
 * The region select and the amounts of the chosen region. Changing region keeps the chosen amount only when the
 * new region sells it; otherwise the choice is cleared and the customer is told why.
 */
export function GiftCardOptions({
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
  note?: ReactNode;
  amountLabel: string;
  onChange?: (v: { region?: string; amount?: string }) => void;
}) {
  const x = useText();
  const only = regions.length === 1 ? regions[0].code : undefined;
  const [region, setRegion] = useState(only ?? defaultRegion);
  const [amount, setAmount] = useState<string>();
  const [cleared, setCleared] = useState(false);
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
    <div className="opt-stack">
      <RegionSelect
        regions={regions}
        value={region}
        onValueChange={pickRegion}
        note={note}
      />
      {cleared ? <Alert tone="warning" title={x.denomCleared} /> : null}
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

/* ------------------------------------------------ 4. Account fields and Player ID ------------------------------------------------ */

/**
 * One field the customer fills in, from the product's checkout fields (`ProductCheckoutField`). The ID field
 * (PLAYER_ID / USER_ID) and an optional SERVER_ID / ZONE_ID become the kit `GameIdField`; the others are kit
 * text fields or a kit select. Validation rules belong to the product, never to this component.
 */
export type AccountField = {
  kind:
    | "PLAYER_ID"
    | "USER_ID"
    | "SERVER_ID"
    | "ZONE_ID"
    | "SERVER_SELECT"
    | "USERNAME"
    | "EMAIL"
    | "PHONE";
  label: string;
  placeholder?: string;
  required: boolean;
  /** Full-value rule from the product configuration; without one any non-empty value is accepted. */
  pattern?: RegExp;
  charset?: "numeric" | "text";
  maxLength?: number;
  /** SERVER_SELECT: the servers or regions to choose from. */
  options?: SelectOption[];
  /** The product's own hint and format error for this field (e.g. "Numbers only, 5 to 12 digits"). */
  helper?: string;
  invalid?: string;
};

export type AccountConfig = {
  fields: AccountField[];
  /** The provider can return the account name for an ID. Without it there is no verify button. */
  lookup: boolean;
  /** This game's own "where do I find it" guide; no guide, no help link. */
  guide?: PlayerIdGuideConfig & { title: string; linkLabel: string };
};

/**
 * `complete`: everything required is filled in and valid. With a lookup, a found account counts, and so does a
 * valid ID whose check could not run (service down, network error): the purchase is not blocked by our outage.
 * "Not found" blocks it.
 */
export type AccountStatus = {
  state: GameIdState;
  complete: boolean;
  name?: string;
};

const ANY = /^.+$/;

function PlayerIdHelp({
  guide,
  formatLabel,
  closeLabel,
}: {
  guide: NonNullable<AccountConfig["guide"]>;
  formatLabel: string;
  closeLabel: string;
}) {
  return (
    <ResponsivePopover
      trigger={
        <button type="button" className="ds-link-btn">
          {guide.linkLabel}
        </button>
      }
      title={guide.title}
      closeLabel={closeLabel}
      width="md"
      align="end"
      media={guide.image}
    >
      <PlayerIdSteps config={guide} formatLabel={formatLabel} />
    </ResponsivePopover>
  );
}

export function AccountPanel({
  game,
  title,
  config,
  texts,
  lookup,
  demo,
  defaultValue,
  onStatusChange,
}: {
  game: { name: string; icon: Artwork };
  title: string;
  config: AccountConfig;
  /** The kit's Player ID wording; the label and placeholder come from the product's own fields. */
  texts: GameIdTexts;
  /** Simulated in the preview: no provider is contacted. */
  lookup?: (id: string, server?: string) => Promise<LookupResult>;
  demo?: { state: GameIdState; name?: string };
  defaultValue?: string;
  onStatusChange?: (s: AccountStatus) => void;
}) {
  const x = useText();
  const idField = config.fields.find(
    (f) => f.kind === "PLAYER_ID" || f.kind === "USER_ID",
  );
  const serverField = config.fields.find(
    (f) => f.kind === "SERVER_ID" || f.kind === "ZONE_ID",
  );
  const others = config.fields.filter(
    (f) => f !== idField && f !== serverField,
  );
  const [extra, setExtra] = useState<Record<string, string>>({});
  const canLookup = config.lookup && !!lookup;

  const gameConfig: GameIdConfig | null = idField
    ? {
        charset: idField.charset ?? "text",
        pattern: idField.pattern ?? ANY,
        maxLength: idField.maxLength ?? 32,
        lookup: canLookup,
        server: serverField
          ? {
              pattern: serverField.pattern ?? ANY,
              maxLength: serverField.maxLength ?? 8,
            }
          : undefined,
      }
    : null;

  const othersOk = others.every(
    (f) =>
      !f.required ||
      (!!extra[f.kind] && (f.pattern ?? ANY).test(extra[f.kind])),
  );
  const [idInfo, setIdInfo] = useState<{ state: GameIdState; name?: string }>({
    state: "empty",
  });
  const onIdChange = useCallback(
    (info: { state: GameIdState; name?: string }) => {
      setIdInfo((prev) =>
        prev.state === info.state && prev.name === info.name
          ? prev
          : { state: info.state, name: info.name },
      );
    },
    [],
  );
  useEffect(() => {
    const idOk = canLookup
      ? idInfo.state === "found" ||
        idInfo.state === "unavailable" ||
        idInfo.state === "error"
      : idInfo.state === "ready";
    onStatusChange?.({
      state: idInfo.state,
      name: idInfo.name,
      complete: idOk && othersOk,
    });
  }, [idInfo, othersOk, canLookup, onStatusChange]);

  return (
    <section
      className="opt-acct ds-surface"
      data-tone="inset"
      aria-label={title}
    >
      <header className="opt-acct__head">
        <Image
          src={game.icon.src}
          alt=""
          width={32}
          height={32}
          className="opt-acct__icon"
        />
        <span className="opt-acct__title">{title}</span>
        <span className="opt-acct__game" dir="auto">
          {game.name}
        </span>
      </header>
      {idField && gameConfig ? (
        <GameIdField
          texts={{
            ...texts,
            label: idField.label,
            placeholder: idField.placeholder ?? texts.placeholder,
            helper: idField.helper ?? null,
            invalid: idField.invalid ?? texts.invalid,
            serverLabel: serverField?.label,
            serverPlaceholder: serverField?.placeholder,
          }}
          config={gameConfig}
          lookup={canLookup ? lookup : undefined}
          demo={demo}
          defaultValue={defaultValue}
          helpAction={
            config.guide ? (
              <PlayerIdHelp
                guide={config.guide}
                formatLabel={x.format}
                closeLabel={x.close}
              />
            ) : (
              <span />
            )
          }
          onChange={onIdChange}
        />
      ) : null}
      {others.map((f) =>
        f.kind === "SERVER_SELECT" ? (
          <Select
            key={f.kind}
            label={f.label}
            required={f.required}
            placeholder={f.placeholder ?? ""}
            groups={[{ options: f.options ?? [] }]}
            value={extra[f.kind]}
            onValueChange={(v) => setExtra((e) => ({ ...e, [f.kind]: v }))}
          />
        ) : (
          <TextField
            key={f.kind}
            label={f.label}
            required={f.required}
            placeholder={f.placeholder}
            valueDir="ltr"
            inputMode={
              f.kind === "EMAIL" ? "email" : f.kind === "PHONE" ? "tel" : "text"
            }
            autoComplete="off"
            value={extra[f.kind] ?? ""}
            onChange={(e) =>
              setExtra((v) => ({ ...v, [f.kind]: e.target.value.trim() }))
            }
          />
        ),
      )}
    </section>
  );
}
