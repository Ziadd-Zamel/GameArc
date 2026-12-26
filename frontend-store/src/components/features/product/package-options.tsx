"use client";

import * as React from "react";
import Image from "next/image";
import {
  BadgePercentIcon,
  CalendarClockIcon,
  CheckIcon,
  CircleSlashIcon,
  Clock3Icon,
  FlameIcon,
  PackageXIcon,
  SparklesIcon,
  StarIcon,
  TicketIcon,
  TrendingUpIcon,
  type LucideIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { RadioGroup as RadioPrimitive } from "radix-ui";
import { cn } from "cn";

import type { Artwork, PackageOption } from "@/components/features/types";
import { Amount, DiscountTag, Price, PriceLoading, discountPct } from "@/components/features/catalogue/price";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Chip, ChipGroup } from "@/components/ui/chip";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { track } from "@/lib/tracking/client";
import { isRtl } from "@/i18n/routing";

/*
 * PackageOptions (from the old commerce kit): the one package chooser, a radio group, in every approved look.
 *  - "card" (default, approved): option cards with the kit radio dot, one badge, the game's currency art (or the
 *    package's own picture), what you get, and a full-width price band that turns royal when chosen.
 *  - "amount" / "amount-row": the product page tiles (layout D): the amount alone (or beside its picture) with the
 *    price under it, and a group switch (UC packs, Prime…) when there are several groups.
 *  - "tile" / "row" / "chip": the phase 2 layouts (kept): tiles with small art, one option per row, dense chips.
 * Give `packages` (one list) or `groups` (titled lists). Unavailable packages stay visible and can't be chosen.
 * Selection shows a royal ring and a filled mark, never colour alone. Badges are the catalogue's own (HOT, POPULAR,
 * NEW, LIMITED) or the computed "best value": one at most.
 */
type PackageGroup = { id: string; title?: string; options: PackageOption[] };
type PackageOptionsVariant = "card" | "amount" | "amount-row" | "tile" | "row" | "chip";
/** Review pages only: shows a state on one option without interaction. */
type OptionForce = { value: string; state: "hover" | "focus" | "pressed" };

/**
 * The game's currency artwork, supplied per game as transparent images. A package uses its own picture first, then
 * small / medium / large by where it sits in its group, then the currency icon. The game's app icon is never used.
 */
type CurrencyArt = {
  icon?: Artwork | null;
  small?: Artwork | null;
  medium?: Artwork | null;
  large?: Artwork | null;
};

const BADGE_ICON: Record<PackageBadge, LucideIcon> = {
  HOT: FlameIcon,
  POPULAR: TrendingUpIcon,
  NEW: SparklesIcon,
  LIMITED: Clock3Icon,
};
const isOff = (o: { inStock: boolean; unavailable?: boolean }) => !o.inStock || !!o.unavailable;

function useNumber() {
  const locale = useLocale();
  const nf = React.useMemo(
    () => new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG"),
    [locale],
  );
  return (n: number) => nf.format(n);
}
function useDir() {
  return isRtl(useLocale()) ? "rtl" : "ltr";
}

/* ------------------------------------------------ card (approved) ------------------------------------------------ */

/** One promo badge at most: the catalogue's own badge first, then the computed "best value". */
function OptionBadge({ badge, bestValue }: { badge?: PackageBadge | null; bestValue?: boolean }) {
  const t = useTranslations("Store");
  if (!badge && !bestValue) return null;
  const Icon = badge ? BADGE_ICON[badge] : StarIcon;
  return (
    <span
      className={cn(
        "inline-flex h-6 max-w-full min-w-0 items-center gap-[5px] overflow-hidden rounded-full px-2.5 text-[12px] font-bold whitespace-nowrap [&>svg]:size-[13px] [&>svg]:flex-none",
        badge ? "bg-lime text-navy" : "bg-lime-subtle text-lime-text",
      )}
    >
      <Icon aria-hidden />
      <span className="truncate">{badge ? t(`badge.${badge}`) : t("bestValue")}</span>
    </span>
  );
}

/** Full-width price band at the bottom of every option card. "Out of stock" and "not sold here" read differently. */
function PriceBand({
  id,
  option,
  price,
  was,
}: {
  id: string;
  option: { inStock: boolean; unavailable?: boolean };
  price: number;
  was?: number | null;
}) {
  const t = useTranslations("Store");
  const band =
    "mx-[calc(var(--ring)-10px)] mt-auto mb-(--ring) flex min-h-10 items-center justify-center gap-1.5 rounded-b-[calc(14px-var(--ring))] bg-hover px-2 py-1 text-center text-[13px] leading-tight font-semibold text-fg-strong transition-colors duration-(--duration-fast)";
  if (option.unavailable || !option.inStock)
    return (
      <span
        id={id}
        className={cn(
          band,
          "text-[#5f6b7e] dark:text-fg-muted [&>svg]:size-[15px] [&>svg]:flex-none",
          !option.unavailable &&
            "bg-[repeating-linear-gradient(-45deg,#eef1f5_0_6px,#e7ebf1_6px_12px)] dark:bg-[repeating-linear-gradient(-45deg,var(--bg-hover)_0_6px,var(--bg-raised)_6px_12px)]",
        )}
      >
        {option.unavailable ? <CircleSlashIcon aria-hidden /> : <PackageXIcon aria-hidden />}
        {option.unavailable ? t("notHere") : t("outOfStock")}
      </span>
    );
  return (
    <span
      id={id}
      className={cn(
        band,
        "group-data-checked/opt:bg-accent-solid group-data-checked/opt:text-white group-data-checked/opt:[&_*]:text-white",
      )}
    >
      <Price
        amount={price}
        was={was}
        size="sm"
        className="flex-wrap justify-center gap-x-1.5 gap-y-0 [&_[data-slot=amount]]:text-[16px]"
      />
    </span>
  );
}

function OptionCard({
  id,
  value,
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
  checked: boolean;
  disabled: boolean;
  force?: OptionForce["state"];
  badge: React.ReactNode;
  media: React.ReactNode;
  band: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      data-checked={checked || undefined}
      data-disabled={disabled || undefined}
      data-force={force}
      className={cn(
        "group/opt relative flex min-w-0 cursor-pointer flex-col rounded-[14px] bg-surface px-2.5 pt-2.5 text-center shadow-[inset_0_0_0_1px_var(--line-subtle)] [--ring:1px]",
        "transition-[background-color,box-shadow,scale] duration-(--duration-fast) ease-out motion-reduce:transition-none",
        "not-data-disabled:not-data-checked:hover:shadow-[inset_0_0_0_1px_var(--border-control),var(--shadow-sm)] data-[force=hover]:not-data-checked:shadow-[inset_0_0_0_1px_var(--border-control),var(--shadow-sm)]",
        "not-data-disabled:active:scale-[0.98] data-[force=pressed]:scale-[0.98]",
        "data-checked:bg-accent-subtle data-checked:shadow-[inset_0_0_0_1.5px_var(--accent-solid)] data-checked:[--ring:1.5px]",
        "has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-solid has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-2 data-[force=focus]:outline-focus-ring",
        "data-disabled:cursor-not-allowed data-disabled:bg-[#f6f8fb] dark:data-disabled:bg-raised",
      )}
    >
      <span className="flex h-6 min-w-0 items-center justify-between gap-1.5">
        <span className="flex min-w-0 overflow-hidden">{badge}</span>
        <RadioPrimitive.Item
          id={id}
          value={value}
          disabled={disabled}
          aria-labelledby={`${id}-what ${id}-price`}
          className={cn(
            "relative grid size-5 flex-none cursor-pointer place-items-center rounded-full bg-surface shadow-[inset_0_0_0_1.5px_var(--border-control)] outline-none transition-[background-color,box-shadow] duration-(--duration-fast)",
            "group-hover/opt:not-disabled:not-data-[state=checked]:bg-hover group-hover/opt:not-disabled:not-data-[state=checked]:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)] group-data-[force=hover]/opt:not-data-[state=checked]:bg-hover",
            "data-[state=checked]:bg-accent-solid data-[state=checked]:shadow-none disabled:cursor-not-allowed disabled:bg-control-disabled disabled:shadow-[inset_0_0_0_1.5px_var(--control-disabled-edge)]",
          )}
        >
          <RadioPrimitive.Indicator className="size-2 rounded-full bg-white" />
        </RadioPrimitive.Item>
      </span>
      {media}
      <span id={`${id}-what`} className="flex min-w-0 flex-col items-center pb-2.5">
        {children}
      </span>
      {band}
    </label>
  );
}

function OptionGrid({
  label,
  value,
  onValueChange,
  loading,
  loadingLabel,
  count,
  skeleton,
  children,
}: {
  label: React.ReactNode;
  value?: string;
  onValueChange?: (v: string) => void;
  loading?: boolean;
  loadingLabel: string;
  count: number;
  skeleton: React.ReactNode;
  children: React.ReactNode;
}) {
  const id = React.useId();
  const dir = useDir();
  const grid =
    "grid auto-rows-fr grid-cols-2 gap-2.5 @min-[440px]/opt:grid-cols-3 @min-[620px]/opt:grid-cols-4";
  return (
    <div className="@container/opt flex flex-col gap-2.5">
      <span id={`${id}-l`} className="text-[15px] font-bold text-fg-strong">
        {label}
      </span>
      {loading ? (
        <div role="status" aria-label={loadingLabel} className={grid}>
          {Array.from({ length: count }, (_, i) => (
            <div
              key={i}
              aria-hidden
              className="flex flex-col rounded-[14px] bg-surface px-2.5 pt-2.5 shadow-[inset_0_0_0_1px_var(--line-subtle)] [--ring:1px]"
            >
              {skeleton}
            </div>
          ))}
        </div>
      ) : (
        <RadioPrimitive.Root
          value={value ?? ""}
          onValueChange={onValueChange}
          dir={dir}
          loop
          aria-labelledby={`${id}-l`}
          className={grid}
        >
          {children}
        </RadioPrimitive.Root>
      )}
    </div>
  );
}

function packageArt(option: PackageOption, rank: number, of: number, art?: CurrencyArt) {
  if (option.art) return option.art;
  // Memberships, passes and subscriptions are not an amount of currency: never the currency picture.
  if (!art || !option.units) return null;
  const pos = rank < 0 || of < 2 ? 0 : rank / (of - 1);
  const tier = pos < 1 / 3 ? "small" : pos < 2 / 3 ? "medium" : "large";
  return art[tier] ?? art.icon ?? null;
}

const isDouble = (o: { deliverTimes?: number }) => (o.deliverTimes ?? 1) > 1;

const isSale = (o: PackageOption) => !!o.compareAtPrice && o.compareAtPrice > o.price;

/** A package's discount in words, as the owner set it: "15% off" or "EGP 40 off" */
function Discount({ option: o, short }: { option: PackageOption; short?: boolean }) {
  const t = useTranslations("Store");
  const pct = discountPct(o.price, o.compareAtPrice);
  // An amount that rounds to 0% is said as an amount
  if (o.discountAs === "amount" || !pct) {
    const value = (o.compareAtPrice ?? 0) - o.price;
    const amount = (
      <Amount
        value={short ? -value : value}
        size="xs"
        className="text-[length:inherit] text-inherit [&_*]:text-inherit"
      />
    );
    return short ? amount : <span>{t.rich("offAmount", { amount: () => amount })}</span>;
  }
  return short ? <bdi dir="ltr">-{pct}%</bdi> : <span>{t("off", { pct })}</span>;
}

/** The discount in a corner of a tile whose badge already says something else */
function DiscountCorner({ option, className }: { option: PackageOption; className?: string }) {
  return (
    <span
      className={cn(
        "absolute z-[1] inline-flex h-[21px] items-center rounded-full bg-sale px-2 text-[12px] font-extrabold whitespace-nowrap text-white",
        className,
      )}
    >
      <Discount option={option} short />
    </span>
  );
}

/** A double's two amounts on its tile, "325 + 325"; in words when it is not an amount */
function DoubleSum({ units }: { units?: number | null }) {
  const t = useTranslations("Store");
  const n = useNumber();
  if (!units) return t("doubleTwice");
  return (
    <bdi dir="ltr" className="tabular-nums">
      {n(units)} + {n(units)}
    </bdi>
  );
}

/** All a double brings, "650 UC": the unit is the word left in the package's name */
export function DoubleTotal({ units, name }: { units: number; name: string }) {
  const n = useNumber();
  const unit = name.replace(/[\d.,+\s]+/g, " ").trim();
  return (
    <>
      <bdi className="tabular-nums">{n(units * 2)}</bdi>
      {/^\S{1,12}$/.test(unit) ? <> {unit}</> : null}
    </>
  );
}

/** How it comes: "325, twice" */
export function DoubleEach({ units }: { units: number }) {
  const t = useTranslations("Store");
  const n = useNumber();
  return t("doubleEach", { n: n(units) });
}

/** What a double brings, beside the price: all of it large, and that it comes in two top-ups */
export function DoubleNote({
  units,
  name,
  className,
}: {
  units?: number | null;
  name: string;
  className?: string;
}) {
  const t = useTranslations("Store");
  return (
    <div className={cn("flex items-center gap-3 rounded-[14px] bg-lime-subtle px-3.5 py-3", className)}>
      <DoubleMark className="size-10 text-[17px]" />
      <p className="min-w-0 text-[13px] leading-[1.5] text-fg-body">
        <strong className="block font-heading text-[18px] leading-[1.35] font-extrabold text-fg-strong">
          {units ? (
            <>
              {t("doubleGet")} <DoubleTotal units={units} name={name} />
            </>
          ) : (
            t("doubleTwice")
          )}
        </strong>
        {units ? <DoubleEach units={units} /> : t("doubleHow")}
        <span className="block">{t("doubleOnce")}</span>
      </p>
    </div>
  );
}

/** The lime "×2" disc of a double */
function DoubleMark({ className }: { className?: string }) {
  return (
    <span
      dir="ltr"
      aria-hidden
      className={cn(
        "inline-grid flex-none place-items-center rounded-full bg-lime font-heading leading-none font-extrabold text-navy",
        className,
      )}
    >
      ×2
    </span>
  );
}

/**
 * What a tile says about the free part, under the name. The name is the total on most games (330 with 30 free): then
 * "300 + 30 bonus", so nobody reads it as 360. A name that is the paid part alone keeps the catalogue's own line
 * ("+5 bonus"), and one that already spells the sum ("21 + 5") needs nothing.
 */
function BonusLine({ option: p }: { option: PackageOption }) {
  const t = useTranslations("Store");
  const n = useNumber();
  const first = (s: string) => Number(/\d[\d,]*/.exec(s)?.[0].replace(/,/g, "") ?? 0);
  if (isDouble(p)) return <DoubleSum units={p.units} />;
  const bonus = p.bonusUnits ?? (/^\+\d/.test(p.bonusText ?? "") ? first(p.bonusText!) : 0);
  if (/\d\s*\+\s*\d/.test(p.name)) return null;
  if (p.units && bonus > 0 && bonus < p.units && first(p.name) === p.units)
    return (
      <>
        {/* Each number alone, in the page's direction: the free part stays beside its word */}
        <bdi>{n(p.units - bonus)}</bdi> + <bdi>{n(bonus)}</bdi> {t("bonusWord")}
      </>
    );
  return p.bonusText ? <span dir="auto">{p.bonusText}</span> : null;
}

/** "600 + 60 bonus" from the catalogue's total (`units`) and its free part (`bonusUnits`): never added twice. */
function OptionSub({ option }: { option: PackageOption }) {
  const t = useTranslations("Store");
  const n = useNumber();
  const sub =
    "flex min-h-[22px] max-w-full items-center justify-center gap-[5px] text-[13px] font-medium text-fg-muted";
  const bonus =
    "inline-flex min-h-5 min-w-0 items-center gap-[3px] rounded-[10px] bg-lime-subtle px-[7px] py-px text-[12px] leading-[1.5] font-bold text-lime-text group-data-checked/opt:bg-surface";
  if (option.units != null && option.bonusUnits)
    return (
      <span className={cn(sub, "whitespace-nowrap")}>
        <bdi dir="ltr" className="tabular-nums">
          {n(option.units - option.bonusUnits)}
        </bdi>
        <span className={bonus}>
          <bdi dir="ltr">+{n(option.bonusUnits)}</bdi> {t("bonusWord")}
        </span>
      </span>
    );
  if (option.bonusText)
    return (
      <span className={sub}>
        <span dir="auto" className={bonus}>
          {option.bonusText}
        </span>
      </span>
    );
  if (option.duration)
    return (
      <span dir="auto" className={cn(sub, "text-balance")}>
        {option.duration}
      </span>
    );
  return <span aria-hidden className={sub} />;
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
  label: React.ReactNode;
  packages: PackageOption[];
  currencyArt?: CurrencyArt;
  value?: string;
  onValueChange?: (v: string) => void;
  loading?: boolean;
  force?: OptionForce;
}) {
  const t = useTranslations("Store");
  const n = useNumber();
  const id = React.useId();
  const sized = packages.filter((p) => p.units).sort((a, b) => a.units! - b.units!);
  const arts = packages.map((p) => packageArt(p, sized.indexOf(p), sized.length, currencyArt));
  const hasArt = arts.some(Boolean);
  const artBox = "mx-auto mb-1 block size-[76px] @max-[439px]/opt:size-16";
  return (
    <OptionGrid
      label={label}
      value={value}
      onValueChange={onValueChange}
      loading={loading}
      loadingLabel={t("loadingPacks")}
      count={Math.max(packages.length, 4)}
      skeleton={
        <>
          <span className="h-6" />
          {hasArt ? <Skeleton className={cn(artBox, "rounded-full")} /> : null}
          <span className="flex flex-col items-center gap-2 pt-1.5 pb-2.5">
            <Skeleton className="h-[22px] w-[58%]" />
            <Skeleton className="h-3 w-[44%]" />
          </span>
          <Skeleton className="mx-[-9px] mt-auto mb-px h-10 rounded-t-none rounded-b-[13px]" />
        </>
      }
    >
      {packages.map((p, i) => {
        const oid = `${id}-${p.id}`;
        const art = arts[i];
        const off = isOff(p);
        return (
          <OptionCard
            key={p.id}
            id={oid}
            value={p.id}
            checked={value === p.id}
            disabled={off}
            force={force?.value === p.id ? force.state : undefined}
            badge={off ? null : <OptionBadge badge={p.badge} bestValue={p.bestValue} />}
            media={
              hasArt ? (
                <span
                  aria-hidden
                  className={cn(
                    artBox,
                    "group-data-disabled/opt:opacity-55 group-data-disabled/opt:grayscale",
                  )}
                >
                  {art ? (
                    <Image
                      src={art.src}
                      alt=""
                      width={art.width}
                      height={art.height}
                      sizes="88px"
                      className="block size-full object-contain drop-shadow-[0_6px_10px_rgb(11_31_61/0.14)]"
                    />
                  ) : !p.units ? (
                    <span className="mx-auto mt-2.5 grid size-12 place-items-center rounded-full bg-hover text-fg-muted [&>svg]:size-6">
                      {p.duration ? <CalendarClockIcon /> : <TicketIcon />}
                    </span>
                  ) : null}
                </span>
              ) : null
            }
            band={<PriceBand id={`${oid}-price`} option={p} price={p.price} was={p.compareAtPrice} />}
          >
            <span
              className={cn(
                "flex max-w-full items-baseline justify-center gap-[5px] pt-0.5",
                p.units ? (hasArt ? "h-[34px]" : "h-10 pt-1.5") : "min-h-[34px] items-center",
              )}
            >
              {p.units ? (
                <>
                  <bdi
                    dir="ltr"
                    className="font-heading text-[25px] leading-[1.2] font-bold whitespace-nowrap text-fg-strong tabular-nums group-data-disabled/opt:text-[#6b778a] @max-[439px]/opt:text-[22px]"
                  >
                    {n(p.units)}
                  </bdi>
                  {p.unit ? (
                    <span className="text-[13px] font-semibold whitespace-nowrap text-fg-muted">
                      {p.unit}
                    </span>
                  ) : null}
                </>
              ) : (
                <span
                  dir="auto"
                  className="font-heading text-[17px] leading-[1.3] font-bold text-balance text-fg-strong [overflow-wrap:anywhere] group-data-disabled/opt:text-[#6b778a]"
                >
                  {p.name}
                </span>
              )}
            </span>
            <OptionSub option={p} />
          </OptionCard>
        );
      })}
    </OptionGrid>
  );
}

/* ------------------------------------------------ tile, row, chip (kept) ------------------------------------------------ */

type ListComposition = "tile" | "row" | "chip";

function Flag({ option }: { option: PackageOption }) {
  const t = useTranslations("Store");
  if (!option.badge && !option.bestValue) return null;
  const Icon = option.badge ? BADGE_ICON[option.badge] : StarIcon;
  return (
    <span
      className={cn(
        "absolute -top-[9px] start-2.5 inline-flex h-[19px] items-center gap-[3px] rounded-full px-[7px] text-[12px] font-bold whitespace-nowrap text-white shadow-[0_0_0_2px_var(--bg-surface)] [&>svg]:size-[11px]",
        "group-data-[comp=chip]/pkg:start-1/2 group-data-[comp=chip]/pkg:-translate-x-1/2 rtl:group-data-[comp=chip]/pkg:translate-x-1/2",
        !option.badge
          ? "bg-lime text-navy"
          : option.badge === "HOT"
            ? "bg-[#c4361d]"
            : option.badge === "NEW"
              ? "bg-royal"
              : option.badge === "LIMITED"
                ? "bg-warning-text"
                : "bg-navy dark:bg-raised",
      )}
    >
      <Icon aria-hidden />
      {option.badge ? t(`badge.${option.badge}`) : t("bestValue")}
    </span>
  );
}

function ListBody({
  option,
  composition,
  loading,
}: {
  option: PackageOption;
  composition: ListComposition;
  loading?: boolean;
}) {
  const t = useTranslations("Store");
  const n = useNumber();
  const off = isOff(option);
  return (
    <>
      {composition !== "chip" ? (
        <span
          aria-hidden
          className={cn(
            "relative block flex-none overflow-hidden rounded-[10px] bg-hover empty:bg-transparent group-data-off/pkg:opacity-50",
            composition === "tile" ? "size-9 [grid-area:art] empty:hidden" : "size-10",
          )}
        >
          {option.art ? (
            <Image
              src={option.art.src}
              alt=""
              fill
              sizes={composition === "row" ? "40px" : "48px"}
              className="object-cover"
            />
          ) : null}
        </span>
      ) : null}
      <span
        className={cn(
          "flex min-w-0 flex-col gap-0.5",
          composition === "tile" && "self-start [grid-area:what]",
          composition === "chip" && "items-center",
        )}
      >
        {option.units != null ? (
          <span
            className={cn(
              "inline-flex flex-wrap items-baseline gap-[5px]",
              composition === "chip" && "justify-center",
            )}
          >
            <bdi
              dir="ltr"
              className={cn(
                "font-heading leading-[1.15] font-bold tabular-nums group-data-off/pkg:text-fg-disabled",
                composition === "tile" ? "text-[20px]" : "text-[18px]",
              )}
            >
              {n(option.units)}
            </bdi>
            {option.unit ? <span className="text-[13px] font-bold text-fg-muted">{option.unit}</span> : null}
          </span>
        ) : (
          <span
            dir="auto"
            className="text-[16px] leading-[1.35] font-bold group-data-off/pkg:text-fg-disabled"
          >
            {option.name}
          </span>
        )}
        {option.duration && composition !== "chip" ? (
          <span className="text-[13px] text-fg-muted">{option.duration}</span>
        ) : null}
        {option.bonusText || option.bonusUnits ? (
          <span
            className={cn(
              "mt-0.5 inline-flex max-w-full items-center gap-1 self-start rounded-[10px] bg-lime-subtle px-2 py-px text-[12px] leading-[1.6] font-bold text-lime-text [&>svg]:size-3 [&>svg]:flex-none",
              composition === "chip" && "self-center",
            )}
          >
            <SparklesIcon aria-hidden />
            <bdi className="min-w-0 [overflow-wrap:anywhere]">
              {option.bonusText ?? t("bonusLine", { units: n(option.bonusUnits!), unit: option.unit ?? "" })}
            </bdi>
          </span>
        ) : null}
      </span>
      <span
        className={cn(
          "flex flex-wrap items-center gap-1.5",
          composition === "tile" &&
            "self-end border-t border-dashed border-line-subtle pt-2.5 [grid-area:pay] group-aria-checked/pkg:border-[#cfdcf3] dark:group-aria-checked/pkg:border-line-subtle",
          composition === "row" && "flex-col items-end gap-0.5",
          composition === "chip" && "justify-center",
        )}
      >
        {loading ? (
          <PriceLoading size="sm" />
        ) : off ? (
          <span className="text-[13px] font-bold text-fg-muted group-data-[off=out]/pkg:before:me-[5px] group-data-[off=out]/pkg:before:inline-block group-data-[off=out]/pkg:before:size-1.5 group-data-[off=out]/pkg:before:rounded-full group-data-[off=out]/pkg:before:bg-warning group-data-[off=out]/pkg:before:align-middle">
            {option.unavailable ? t("unavailable") : t("outOfStock")}
          </span>
        ) : (
          <>
            <Price
              amount={option.price}
              was={option.compareAtPrice}
              size={composition === "chip" ? "sm" : "md"}
              stack={composition !== "row"}
              className={
                composition === "chip" ? "items-center" : composition === "row" ? "items-end" : undefined
              }
            />
            {composition === "row" ? <DiscountTag price={option.price} was={option.compareAtPrice} /> : null}
          </>
        )}
      </span>
      <span
        aria-hidden
        className={cn(
          "absolute end-2 top-2 grid size-5 place-items-center rounded-full bg-surface text-transparent shadow-[inset_0_0_0_1.5px_var(--border-control)] transition-colors group-aria-checked/pkg:bg-accent-solid group-aria-checked/pkg:text-white group-aria-checked/pkg:shadow-none group-data-off/pkg:hidden [&>svg]:size-[13px] [&>svg]:stroke-[3.2]",
          composition === "row" && "end-3.5 top-1/2 -mt-2.5",
          composition === "chip" && "end-1.5 top-1.5 size-[18px]",
        )}
      >
        <CheckIcon />
      </span>
      <Flag option={option} />
    </>
  );
}

const listGrid: Record<ListComposition, string> = {
  tile: "grid-cols-2 gap-2.5 @min-[600px]/pkgs:grid-cols-3 @min-[900px]/pkgs:grid-cols-4",
  row: "grid-cols-1 gap-2 @min-[600px]/pkgs:grid-cols-2",
  chip: "grid-cols-3 gap-2 @min-[600px]/pkgs:grid-cols-4 @min-[900px]/pkgs:grid-cols-6",
};
const listItem: Record<ListComposition, string> = {
  tile: "min-h-[150px] grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto] gap-y-2 p-3 [grid-template-areas:'art''what''pay']",
  row: "min-h-[68px] grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 py-3 ps-3 pe-11",
  chip: "min-h-[84px] grid-cols-[minmax(0,1fr)] content-center justify-items-center gap-1 px-2 pt-3.5 pb-2.5 text-center",
};

/**
 * ListPackages: one tab stop; arrow keys move and select in the reading direction, Home/End jump, unavailable
 * options are skipped.
 */
function ListPackages({
  label,
  groups,
  composition = "tile",
  defaultValue,
  value: controlled,
  onValueChange,
  loading,
  force,
}: {
  label: React.ReactNode;
  groups: PackageGroup[];
  composition?: ListComposition;
  defaultValue?: string;
  value?: string;
  onValueChange?: (id: string) => void;
  /** Prices still loading: options keep their size, prices shimmer. */
  loading?: boolean;
  force?: OptionForce;
}) {
  const dir = useDir();
  const [inner, setInner] = React.useState(defaultValue);
  const value = controlled ?? inner;
  const enabled = groups.flatMap((g) => g.options).filter((o) => !isOff(o));
  const refs = React.useRef(new Map<string, HTMLButtonElement>());
  const labelId = React.useId();
  const select = (id: string) => {
    setInner(id);
    onValueChange?.(id);
  };
  const tabStop = value && enabled.some((o) => o.id === value) ? value : enabled[0]?.id;
  const onKey = (e: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    const i = enabled.findIndex((o) => o.id === id);
    if (i < 0) return;
    const fwd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    let next = -1;
    if (e.key === fwd || e.key === "ArrowDown") next = (i + 1) % enabled.length;
    else if (e.key === back || e.key === "ArrowUp") next = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    select(enabled[next].id);
    refs.current.get(enabled[next].id)?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelId}
      aria-busy={loading || undefined}
      className="@container/pkgs flex flex-col gap-[18px]"
    >
      <span id={labelId} className="sr-only">
        {label}
      </span>
      {groups.map((g) => (
        <div key={g.id} role="presentation">
          {g.title ? (
            <p aria-hidden className="mb-2.5 text-[14px] font-bold text-fg-body">
              {g.title}
            </p>
          ) : null}
          <div role="presentation" className={cn("grid pt-2", listGrid[composition])}>
            {g.options.map((o) => {
              const off = isOff(o);
              return (
                <button
                  key={o.id}
                  ref={(el) => {
                    if (el) refs.current.set(o.id, el);
                    else refs.current.delete(o.id);
                  }}
                  type="button"
                  role="radio"
                  aria-checked={value === o.id}
                  aria-disabled={off || undefined}
                  tabIndex={off ? -1 : o.id === tabStop ? 0 : -1}
                  data-comp={composition}
                  data-off={off ? (o.unavailable ? "unavailable" : "out") : undefined}
                  data-force={force?.value === o.id ? force.state : undefined}
                  onClick={() => !off && select(o.id)}
                  onKeyDown={(e) => onKey(e, o.id)}
                  className={cn(
                    "group/pkg relative grid min-w-0 cursor-pointer rounded-[16px] bg-surface text-start text-fg-strong shadow-[inset_0_0_0_1px_var(--line-subtle)] outline-none transition-[box-shadow,background-color] duration-(--duration-fast)",
                    "not-data-off:not-aria-checked:hover:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)] data-[force=hover]:shadow-[inset_0_0_0_1.5px_var(--control-edge-hover)] not-data-off:active:bg-hover",
                    "focus-visible:shadow-[inset_0_0_0_1px_var(--line-subtle),0_0_0_3px_var(--focus-ring)] data-[force=focus]:shadow-[inset_0_0_0_1px_var(--line-subtle),0_0_0_3px_var(--focus-ring)]",
                    "aria-checked:bg-accent-subtle aria-checked:shadow-[inset_0_0_0_2px_var(--accent-solid)] aria-checked:focus-visible:shadow-[inset_0_0_0_2px_var(--accent-solid),0_0_0_3px_var(--focus-ring)]",
                    "data-off:cursor-not-allowed data-off:bg-[#f7f8fa] data-off:shadow-[inset_0_0_0_1px_var(--line-subtle)] dark:data-off:bg-raised",
                    listItem[composition],
                  )}
                >
                  <ListBody option={o} composition={composition} loading={loading} />
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Loading placeholder with the real grid's footprint, so nothing jumps when packages arrive. */
function ListPackagesSkeleton({
  count = 6,
  composition = "tile",
}: {
  count?: number;
  composition?: ListComposition;
}) {
  return (
    <div aria-hidden className="@container/pkgs">
      <div className={cn("grid pt-2", listGrid[composition])}>
        {Array.from({ length: count }, (_, i) => (
          <Skeleton
            key={i}
            className={cn(
              "rounded-[16px]",
              composition === "tile"
                ? "min-h-[150px]"
                : composition === "row"
                  ? "min-h-[68px]"
                  : "min-h-[84px]",
            )}
          />
        ))}
      </div>
    </div>
  );
}

/** What a discounted package saves, under the total in the price box */
export function SavedLine({ option, className }: { option: PackageOption; className?: string }) {
  const t = useTranslations("Store");
  if (!isSale(option)) return null;
  return (
    <p
      className={cn(
        "flex items-center justify-between gap-3 text-[14px] font-bold text-sale-text [&_[data-slot=amount]_*]:text-inherit",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 [&>svg]:size-[18px] [&>svg]:flex-none">
        <BadgePercentIcon aria-hidden />
        <Discount option={option} />
      </span>
      {option.discountAs === "amount" ? null : (
        <span>
          {t("save")}{" "}
          <Amount value={option.compareAtPrice! - option.price} size="sm" className="text-inherit" />
        </span>
      )}
    </p>
  );
}

/* ------------------------------------------------ amount, amount-row (product page tiles) ------------------------------------------------ */

/**
 * The product page's package tiles (layout D): a group switch over one radio group of tiles. "stack" shows the
 * amount alone, centred, the price under it; "row" puts the picture beside the amount. The choice stays when the
 * group changes.
 */
function AmountPackages({
  groups,
  value,
  onValueChange,
  columns,
  tiles = "row",
}: {
  groups: PackageGroup[];
  value?: string;
  onValueChange?: (id: string) => void;
  columns?: "wide";
  /** stack: amount over price; row: picture beside the amount; voucher: a gift card's value on a card stage */
  tiles?: "row" | "stack" | "voucher";
}) {
  const t = useTranslations("Store");
  const dir = useDir();
  // Opens on the group holding the chosen pack (e.g. the cheapest, chosen for the buyer)
  const [gid, setGid] = React.useState(
    () => groups.find((g) => g.options.some((o) => o.id === value))?.id ?? groups[0]?.id,
  );
  // Packages that can't be bought now wait behind a button, unless the group has nothing else
  const [showOff, setShowOff] = React.useState(false);
  const found = groups.find((g) => g.id === gid) ?? groups[0];
  if (!found) return null;
  // Always smallest to largest: by price, then by the first number in the name
  const size = (o: PackageOption) => Number(/[\d,.]+/.exec(o.name)?.[0]?.replace(/,/g, "") ?? 0);
  const sorted = [...found.options].sort((a, b) => a.price - b.price || size(a) - size(b));
  const ready = sorted.filter((o) => !isOff(o));
  const hidden = ready.length ? sorted.length - ready.length : 0;
  const group = {
    ...found,
    options: hidden ? [...ready, ...(showOff ? sorted.filter(isOff) : [])] : sorted,
  };
  const stack = tiles === "stack";
  // Phones show two in a row: a last one left alone takes the whole row
  const lone = group.options.length % 2 === 1 && group.options.length > 1;
  return (
    <div className="@container/picker flex flex-col gap-3.5">
      {groups.length > 4 ? (
        <ChipGroup label={t("packageGroups")} scroll>
          {groups.map((g) => (
            <Chip key={g.id} pressed={g.id === group.id} onPressedChange={() => setGid(g.id)}>
              {g.title}
            </Chip>
          ))}
        </ChipGroup>
      ) : groups.length > 1 ? (
        <ToggleGroup
          block
          variant="solid"
          aria-label={t("packageGroups")}
          dir={dir}
          value={group.id}
          onValueChange={setGid}
        >
          {groups.map((g) => (
            <ToggleGroupItem
              key={g.id}
              value={g.id}
              className={
                groups.length > 2 ? "flex-auto text-[13px] @min-[400px]/picker:text-[14px]" : undefined
              }
            >
              {g.title}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : null}
      <RadioPrimitive.Root
        value={value ?? ""}
        onValueChange={onValueChange}
        aria-label={group.title ? `${t("packages")}: ${group.title}` : t("packages")}
        dir={dir}
        loop
        className={cn(
          "grid grid-cols-2 gap-x-2 gap-y-3 pt-2 @min-[440px]/picker:grid-cols-3 @min-[440px]/picker:gap-x-2.5 @min-[440px]/picker:gap-y-3.5",
          columns === "wide" && "@min-[700px]/picker:grid-cols-4",
          lone && "@max-[439px]/picker:[&>:last-child]:col-span-2",
        )}
      >
        {tiles === "voucher"
          ? group.options.map((p) => <VoucherTile key={p.id} option={p} />)
          : group.options.map((p) => {
              const off = isOff(p);
              // A special pack stands out: a double has a lime selection, "popular" glows warm orange, "best value" lime
              const special = off
                ? null
                : isDouble(p)
                  ? "double"
                  : p.badge === "POPULAR"
                    ? "hot"
                    : p.bestValue
                      ? "value"
                      : isSale(p)
                        ? "sale"
                        : null;
              const badge =
                special === "double" ? (
                  t("doubleBadge")
                ) : special === "hot" ? (
                  t("badge.POPULAR")
                ) : special === "value" ? (
                  t("bestValue")
                ) : special === "sale" ? (
                  <Discount option={p} />
                ) : null;
              return (
                <RadioPrimitive.Item
                  key={p.id}
                  value={p.id}
                  disabled={off}
                  className={cn(
                    "group/pack relative grid cursor-pointer content-start gap-x-2.5 gap-y-0.5 rounded-[16px] border-[1.5px] border-line-subtle bg-surface text-start text-fg-strong outline-none transition-[border-color,box-shadow,scale] duration-150",
                    "not-data-disabled:hover:border-[#b9c7da] not-data-disabled:hover:shadow-sm not-data-disabled:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring",
                    "data-[state=checked]:border-accent-solid data-[state=checked]:bg-accent-subtle data-[state=checked]:shadow-[inset_0_0_0_1px_var(--accent-solid)]",
                    "data-disabled:cursor-not-allowed data-disabled:bg-hover",
                    special === "hot" &&
                      "not-data-[state=checked]:border-[#ff8a3d] not-data-[state=checked]:bg-[linear-gradient(180deg,rgb(255_138_61/0.13),transparent_60%)] not-data-[state=checked]:shadow-[0_10px_26px_-14px_rgb(255_106_26/0.7)]",
                    special === "value" &&
                      "not-data-[state=checked]:border-[#9fd12a] not-data-[state=checked]:bg-[linear-gradient(180deg,rgb(182_230_62/0.18),transparent_60%)] not-data-[state=checked]:shadow-[0_10px_26px_-14px_rgb(132_176_20/0.75)]",
                    special === "sale" &&
                      "not-data-[state=checked]:border-sale-line not-data-[state=checked]:bg-[linear-gradient(180deg,rgb(225_29_72/0.1),transparent_60%)] not-data-[state=checked]:shadow-[0_10px_26px_-14px_rgb(225_29_72/0.6)]",
                    // Its badge says it is a double; chosen, it turns lime instead of the usual blue
                    special === "double" &&
                      "not-data-disabled:hover:border-[#9fd12a] data-[state=checked]:border-[#9fd12a] data-[state=checked]:bg-surface data-[state=checked]:bg-[linear-gradient(180deg,rgb(182_230_62/0.2),transparent_65%)] data-[state=checked]:shadow-[inset_0_0_0_1px_#9fd12a,0_10px_26px_-14px_rgb(132_176_20/0.75)]",
                    stack
                      ? "grid-cols-[minmax(0,1fr)] content-between justify-items-center gap-y-0.5 px-2 pt-3 pb-2.5 text-center [grid-template-areas:'art''title''sub''bonus''price'] @min-[440px]/picker:gap-y-1 @min-[440px]/picker:px-2.5 @min-[440px]/picker:pt-5 @min-[440px]/picker:pb-3.5"
                      : "min-h-[104px] grid-cols-[auto_minmax(0,1fr)] px-3 pt-3.5 pb-3 [grid-template-areas:'art_title''art_sub''art_bonus''price_price'] @max-[439px]/picker:min-h-0 @max-[439px]/picker:grid-cols-[minmax(0,1fr)] @max-[439px]/picker:gap-y-[3px] @max-[439px]/picker:px-2.5 @max-[439px]/picker:pb-2.5 @max-[439px]/picker:[grid-template-areas:'art''title''sub''bonus''price']",
                  )}
                >
                  {badge ? (
                    <span
                      className={cn(
                        "absolute -top-3 start-1/2 inline-flex h-6 -translate-x-1/2 items-center gap-1 overflow-hidden rounded-full px-2.5 text-[12px] font-extrabold whitespace-nowrap shadow-[0_4px_10px_-3px_rgb(4_12_32/0.35)] rtl:translate-x-1/2 [&>svg]:size-3.5 [&>svg]:flex-none",
                        "before:absolute before:inset-y-0 before:start-0 before:w-1/3 before:animate-shine before:bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.75),transparent)] before:content-[''] rtl:[--flip:-1] motion-reduce:before:hidden",
                        special === "hot"
                          ? "bg-[linear-gradient(90deg,#ffa53d,#ff5f2e)] text-white"
                          : special === "sale"
                            ? "bg-sale text-white"
                            : "bg-[linear-gradient(90deg,#c8f25a,#9fd12a)] text-navy",
                      )}
                    >
                      {special === "double" ? (
                        <span dir="ltr" aria-hidden>
                          ×2
                        </span>
                      ) : special === "hot" ? (
                        <FlameIcon aria-hidden />
                      ) : special === "sale" ? (
                        <BadgePercentIcon aria-hidden />
                      ) : (
                        <StarIcon aria-hidden />
                      )}
                      {badge}
                    </span>
                  ) : null}
                  {special && special !== "sale" && isSale(p) ? (
                    <DiscountCorner option={p} className="start-2 top-3.5" />
                  ) : null}
                  <RadioPrimitive.Indicator
                    className={cn(
                      "absolute end-2.5 top-2.5 inline-grid size-5 place-items-center rounded-full bg-accent-solid text-white [&>svg]:size-[13px] [&>svg]:stroke-3",
                      special === "double" && "bg-lime text-navy",
                    )}
                  >
                    <CheckIcon aria-hidden />
                  </RadioPrimitive.Indicator>
                  {p.art && stack ? (
                    <span
                      className={cn(
                        "relative mb-1 block size-14 transition-transform @min-[440px]/picker:mb-2 @min-[440px]/picker:size-[76px] duration-200 [grid-area:art] group-hover/pack:-translate-y-0.5 group-hover/pack:scale-105 group-data-[state=checked]/pack:scale-105 group-data-disabled/pack:opacity-55 @min-[700px]/picker:size-[84px]",
                        (special === "hot" || special === "value" || special === "sale") &&
                          "before:absolute before:inset-[8%] before:-z-0 before:rounded-full before:blur-xl before:content-['']",
                        special === "hot" && "before:bg-[rgb(255_138_61/0.45)]",
                        special === "sale" && "before:bg-[rgb(225_29_72/0.28)]",
                        special === "value" && "before:bg-[rgb(182_230_62/0.5)]",
                      )}
                    >
                      {/* A double shows its picture twice, one behind the other */}
                      {(special === "double" ? ["back", "front"] : ["one"]).map((layer) => (
                        <Image
                          key={layer}
                          src={p.art!.src}
                          alt=""
                          width={168}
                          height={168}
                          className={cn(
                            "absolute inset-0 size-full rounded-[14px] object-contain drop-shadow-[0_6px_10px_rgb(4_12_32/0.22)]",
                            layer === "back" && "translate-x-[24%] -translate-y-[6%] scale-[0.82] rotate-6",
                            layer === "front" && "-translate-x-[14%] translate-y-[4%] scale-90",
                          )}
                        />
                      ))}
                    </span>
                  ) : null}
                  {p.art && !stack ? (
                    <Image
                      src={p.art.src}
                      alt=""
                      width={44}
                      height={44}
                      className="size-10 rounded-[10px] object-cover shadow-[0_1px_3px_rgb(4_12_32/0.25)] [grid-area:art] group-data-disabled/pack:opacity-55 @max-[439px]/picker:mb-1 @max-[439px]/picker:size-[30px] @max-[439px]/picker:rounded-[8px]"
                    />
                  ) : null}
                  <span
                    dir="auto"
                    className={cn(
                      "font-heading text-[17px] leading-[1.25] font-extrabold [grid-area:title] group-data-disabled/pack:opacity-55",
                      stack
                        ? "line-clamp-2 text-[13.5px] leading-[1.3] [overflow-wrap:anywhere] @min-[440px]/picker:text-[16px]"
                        : "pe-[18px] [overflow-wrap:anywhere] @max-[439px]/picker:pe-0 @max-[439px]/picker:text-[16px] @max-[439px]/picker:whitespace-nowrap @max-[439px]/picker:[overflow-wrap:normal]",
                    )}
                  >
                    {p.name}
                  </span>
                  {p.duration ? (
                    <span className="text-[13px] font-bold text-fg-body [grid-area:sub] group-data-disabled/pack:opacity-55">
                      {p.duration}
                    </span>
                  ) : null}
                  {p.bonusText || isDouble(p) ? (
                    <span
                      className={cn(
                        "text-[12px] font-bold text-accent-text [grid-area:bonus] group-data-disabled/pack:opacity-55",
                        special === "double" &&
                          "rounded-full bg-lime-subtle px-2.5 py-0.5 text-[13px] text-lime-text",
                      )}
                    >
                      <BonusLine option={p} />
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-t border-dashed border-line-subtle pt-2.5 [grid-area:price] group-data-[state=checked]/pack:border-[rgb(46_111_214/0.25)] @max-[439px]/picker:mt-2 @max-[439px]/picker:pt-2",
                      stack &&
                        "mt-1 justify-center gap-x-1.5 gap-y-0 justify-self-stretch border-t-0 pt-0 @min-[440px]/picker:mt-2.5 max-[439px]:[&_[data-slot=amount]]:text-[15px]",
                    )}
                  >
                    {off ? (
                      <span className="text-[13px] font-bold text-fg-muted">
                        {p.unavailable ? t("unavailable") : t("outOfStock")}
                      </span>
                    ) : (
                      <>
                        <Amount value={p.price} size="md" className="font-heading font-extrabold" />
                        {p.compareAtPrice && p.compareAtPrice > p.price ? (
                          <s>
                            <span className="sr-only">{t("was")} </span>
                            <Amount value={p.compareAtPrice} size="xs" muted />
                          </s>
                        ) : null}
                      </>
                    )}
                  </span>
                </RadioPrimitive.Item>
              );
            })}
      </RadioPrimitive.Root>
      {hidden && !showOff ? (
        <Button variant="link" size="sm" className="self-center" onClick={() => setShowOff(true)}>
          {t("showSoldOut", { n: hidden })}
        </Button>
      ) : null}
    </div>
  );
}

/**
 * A package as a small card: its artwork on a stage, the name under it and a full-width price band that turns royal
 * light when chosen. One badge at most, as on the other tiles.
 * look "card": a gift card on a dark stage tinted by a blurred copy of itself.
 * look "item": a top-up's item art (gems, coins, a pass) floating on a soft light stage with a glow behind it.
 */
function VoucherTile({ option: p, look = "card" }: { option: PackageOption; look?: "card" | "item" }) {
  const item = look === "item";
  const t = useTranslations("Store");
  const off = isOff(p);
  const special = off
    ? null
    : p.badge === "POPULAR"
      ? "hot"
      : p.bestValue
        ? "value"
        : isSale(p)
          ? "sale"
          : null;
  const badge =
    special === "hot" ? (
      t("badge.POPULAR")
    ) : special === "value" ? (
      t("bestValue")
    ) : special === "sale" ? (
      <Discount option={p} />
    ) : null;
  return (
    <RadioPrimitive.Item
      value={p.id}
      disabled={off}
      className={cn(
        "group/pack relative flex cursor-pointer flex-col overflow-hidden rounded-[16px] bg-surface p-1 pb-0 text-center @min-[440px]/picker:rounded-[18px] @min-[440px]/picker:p-1.5 @min-[440px]/picker:pb-0 text-fg-strong shadow-[0_0_0_1px_rgb(11_31_61/0.11),0_1px_2px_rgb(11_31_61/0.05)] outline-none transition-[box-shadow,translate] duration-150",
        "not-data-disabled:hover:-translate-y-0.5 not-data-disabled:hover:shadow-[0_0_0_1px_var(--border-control),0_12px_24px_-14px_rgb(11_31_61/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring",
        "data-[state=checked]:shadow-[0_0_0_2px_var(--accent-solid),0_14px_28px_-16px_rgb(46_111_214/0.7)]",
        "data-disabled:cursor-not-allowed",
        !special && "dark:not-data-[state=checked]:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
        special === "hot" &&
          "not-data-[state=checked]:shadow-[0_0_0_1.5px_#ff8a3d,0_12px_26px_-16px_rgb(255_106_26/0.8)]",
        special === "value" &&
          "not-data-[state=checked]:shadow-[0_0_0_1.5px_#9fd12a,0_12px_26px_-16px_rgb(132_176_20/0.8)]",
        special === "sale" &&
          "not-data-[state=checked]:shadow-[0_0_0_1.5px_var(--sale-line),0_12px_26px_-16px_rgb(225_29_72/0.7)]",
      )}
    >
      <span
        className={cn(
          "relative isolate grid h-[88px] place-items-center @min-[440px]/picker:h-[118px] overflow-hidden rounded-[13px] group-data-disabled/pack:opacity-55",
          item
            ? "bg-[radial-gradient(60%_70%_at_50%_55%,rgb(46_111_214/0.16),transparent_70%),linear-gradient(180deg,var(--bg-hover),var(--bg-raised))] group-data-[state=checked]/pack:bg-[radial-gradient(60%_70%_at_50%_55%,rgb(46_111_214/0.3),transparent_70%),linear-gradient(180deg,var(--bg-hover),var(--bg-raised))] dark:bg-[radial-gradient(60%_70%_at_50%_55%,rgb(46_111_214/0.35),transparent_70%),linear-gradient(180deg,rgb(255_255_255/0.06),rgb(255_255_255/0.02))]"
            : "bg-navy after:absolute after:inset-0 after:-z-10 after:bg-[radial-gradient(70%_80%_at_50%_50%,transparent_40%,rgb(4_12_32/0.45))] after:content-['']",
          item &&
            special === "hot" &&
            "bg-[radial-gradient(60%_70%_at_50%_55%,rgb(255_138_61/0.3),transparent_70%),linear-gradient(180deg,var(--bg-hover),var(--bg-raised))]",
          item &&
            special === "value" &&
            "bg-[radial-gradient(60%_70%_at_50%_55%,rgb(182_230_62/0.38),transparent_70%),linear-gradient(180deg,var(--bg-hover),var(--bg-raised))]",
        )}
      >
        {p.art && !item ? (
          <Image
            src={p.art.src}
            alt=""
            aria-hidden
            width={160}
            height={213}
            className="absolute inset-0 -z-20 size-full scale-[1.6] object-cover blur-[14px] saturate-[1.2] group-data-disabled/pack:grayscale"
          />
        ) : null}
        {p.art ? (
          <Image
            src={p.art.src}
            alt=""
            width={160}
            height={213}
            className={cn(
              "object-contain transition-transform duration-200 group-hover/pack:scale-[1.04] group-data-[state=checked]/pack:scale-[1.06] group-data-disabled/pack:grayscale",
              item
                ? "size-[62px] rounded-[12px] drop-shadow-[0_8px_10px_rgb(4_12_32/0.25)] @min-[440px]/picker:size-[84px]"
                : "h-[70px] w-auto rounded-[6px] drop-shadow-[0_8px_12px_rgb(0_0_0/0.45)] @min-[440px]/picker:h-[94px] @min-[440px]/picker:rounded-[8px]",
            )}
          />
        ) : null}
        {badge ? (
          <span
            className={cn(
              "absolute start-2 top-2 inline-flex h-[22px] items-center gap-1 rounded-full px-2 text-[12px] font-extrabold whitespace-nowrap [&>svg]:size-3 [&>svg]:flex-none",
              special === "hot"
                ? "bg-[linear-gradient(90deg,#ffa53d,#ff5f2e)] text-white"
                : special === "sale"
                  ? "bg-sale text-white"
                  : "bg-lime text-navy",
            )}
          >
            {special === "hot" ? (
              <FlameIcon aria-hidden />
            ) : special === "sale" ? (
              <BadgePercentIcon aria-hidden />
            ) : (
              <StarIcon aria-hidden />
            )}
            {badge}
          </span>
        ) : null}
        {special && special !== "sale" && isSale(p) ? (
          <DiscountCorner option={p} className="start-2 bottom-2" />
        ) : null}
        {off ? (
          <span className="absolute inset-x-2 top-1/2 inline-flex -translate-y-1/2 -rotate-6 items-center justify-center gap-1 rounded-[8px] border border-dashed border-white/55 bg-[rgb(11_31_61/0.82)] py-1 text-[12px] font-extrabold whitespace-nowrap text-white shadow-[0_6px_14px_-6px_rgb(0_0_0/0.6)] backdrop-blur-[2px] [&>svg]:size-3.5 [&>svg]:flex-none">
            <PackageXIcon aria-hidden />
            {p.unavailable ? t("unavailable") : t("outOfStock")}
          </span>
        ) : null}
        <RadioPrimitive.Indicator className="absolute end-2 top-2 inline-grid size-[22px] place-items-center rounded-full bg-accent-solid text-white shadow-[0_2px_6px_rgb(0_0_0/0.35)] [&>svg]:size-[13px] [&>svg]:stroke-3">
          <CheckIcon aria-hidden />
        </RadioPrimitive.Indicator>
      </span>
      <span
        dir="auto"
        className="px-1 pt-1.5 pb-1.5 font-heading text-[13px] leading-[1.3] text-balance @min-[440px]/picker:pt-2.5 @min-[440px]/picker:pb-2 @min-[440px]/picker:text-[17px] font-extrabold [overflow-wrap:anywhere] group-data-disabled/pack:opacity-55"
      >
        {p.name}
      </span>
      {p.duration || p.bonusText ? (
        <span className="-mt-1 flex flex-col items-center px-1 pb-1.5 text-[12px] leading-[1.35] font-bold group-data-disabled/pack:opacity-55 @min-[440px]/picker:text-[12.5px]">
          {p.duration ? <span className="text-fg-body">{p.duration}</span> : null}
          {p.bonusText ? (
            <span className="text-accent-text">
              <BonusLine option={p} />
            </span>
          ) : null}
        </span>
      ) : null}
      <span
        className={cn(
          "-mx-1 mt-auto flex min-h-9 flex-wrap @min-[440px]/picker:-mx-1.5 max-[439px]:[&_[data-slot=amount]]:text-[15px] @min-[440px]/picker:min-h-11 items-center justify-center gap-x-2 border-t border-line-subtle bg-hover px-2 py-1.5 transition-colors duration-150",
          "group-data-[state=checked]/pack:border-[rgb(46_111_214/0.25)] group-data-[state=checked]/pack:bg-accent-subtle",
          off && "bg-[repeating-linear-gradient(-45deg,var(--bg-hover)_0_6px,var(--bg-raised)_6px_12px)]",
        )}
      >
        {off ? (
          <span aria-hidden className="text-[15px] font-bold text-fg-muted">
            —
          </span>
        ) : (
          <>
            <Amount value={p.price} size="md" className="font-heading font-extrabold" />
            {p.compareAtPrice && p.compareAtPrice > p.price ? (
              <s>
                <span className="sr-only">{t("was")} </span>
                <Amount value={p.compareAtPrice} size="xs" muted />
              </s>
            ) : null}
          </>
        )}
      </span>
    </RadioPrimitive.Item>
  );
}

/* ------------------------------------------------ PackageOptions ------------------------------------------------ */

function PackageOptions({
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
  wide,
  voucher,
}: {
  variant?: PackageOptionsVariant;
  /** The group's accessible name (and visible heading on "card"). */
  label: React.ReactNode;
  packages?: PackageOption[];
  groups?: PackageGroup[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  /** Prices still loading ("card", "tile", "row", "chip"). */
  loading?: boolean;
  force?: OptionForce;
  /** card: the game's currency art, picked by each package's place in its group. */
  currencyArt?: CurrencyArt;
  /** amount, amount-row: the wider grid. */
  wide?: boolean;
  /** amount: gift card packages as card tiles */
  voucher?: boolean;
}) {
  const list = packages ?? groups?.flatMap((g) => g.options) ?? [];
  const grouped = groups ?? [{ id: "all", options: list }];
  const onPick = (id: string) => {
    onValueChange?.(id);
    const o = list.find((x) => x.id === id);
    track({ type: "SELECT_PACKAGE", packageId: id, name: o?.name, value: o?.price });
  };
  if (variant === "amount" || variant === "amount-row")
    return (
      <AmountPackages
        groups={grouped}
        value={value}
        onValueChange={onPick}
        columns={wide ? "wide" : undefined}
        tiles={voucher ? "voucher" : variant === "amount" ? "stack" : "row"}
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
        onValueChange={onPick}
        loading={loading}
        force={force}
      />
    );
  return (
    <CardPackages
      label={label}
      packages={list}
      currencyArt={currencyArt}
      value={value}
      onValueChange={onPick}
      loading={loading}
      force={force}
    />
  );
}

/** Loading placeholder for the "tile", "row" and "chip" looks. ("card" has `loading`; "amount" loads with the page.) */
function PackageOptionsSkeleton({
  count = 6,
  variant = "tile",
}: {
  count?: number;
  variant?: ListComposition;
}) {
  return <ListPackagesSkeleton count={count} composition={variant} />;
}

export {
  AmountPackages,
  ListPackages,
  ListPackagesSkeleton,
  OptionBadge,
  OptionCard,
  OptionGrid,
  PackageOptions,
  PackageOptionsSkeleton,
  PriceBand,
  isOff,
};
export type { CurrencyArt, OptionForce, PackageGroup, PackageOptionsVariant };
