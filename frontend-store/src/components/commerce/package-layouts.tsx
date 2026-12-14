"use client";

import { Check, Flame, Sparkles, Star, Clock3, TrendingUp } from "lucide-react";
import Image from "next/image";
import { RadioGroup as RadioP } from "radix-ui";
import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { formatNumber, useCommerce } from "./i18n";
import { Amount, DiscountTag, Price } from "./price";
import type { PackageBadge, PackageOption } from "./types";

/**
 * Internal: the layouts behind PackageOptions (options.tsx). Use PackageOptions, never these directly.
 *
 * ListPackages ("tile", "row", "chip"; phase 2, kept as alternatives; styles commerce.css `.cm-pkgs`).
 * A radio group (role=radiogroup / role=radio) with one tab stop: arrow keys move and select
 * in the reading direction, Home/End jump, unavailable options are skipped. Selection shows a royal border AND a
 * check mark, never colour alone. Each option answers "what do I get" (units, bonus) and "what do I pay".
 *
 * Compositions:
 * - tile: vertical tile with small currency art; 2 columns on phones, up to 4 on desktop.
 * - row: one option per row (art · what you get · price); best for long lists and memberships.
 * - chip: dense, art-free; for gift card denominations and short lists.
 */
export type PackageComposition = "tile" | "row" | "chip";
export type PackageGroup = {
  id: string;
  title?: string;
  options: PackageOption[];
};

const BADGE_ICON: Record<PackageBadge, typeof Flame> = {
  HOT: Flame,
  POPULAR: TrendingUp,
  NEW: Sparkles,
  LIMITED: Clock3,
};

function Flag({ option }: { option: PackageOption }) {
  const { t } = useCommerce();
  if (option.badge) {
    const Icon = BADGE_ICON[option.badge];
    return (
      <span className="cm-pkg__flag" data-badge={option.badge}>
        <Icon aria-hidden="true" />
        {t.badge[option.badge]}
      </span>
    );
  }
  if (option.bestValue) {
    return (
      <span className="cm-pkg__flag" data-badge="BEST">
        <Star aria-hidden="true" />
        {t.bestValue}
      </span>
    );
  }
  return null;
}

function What({
  option,
  composition,
}: {
  option: PackageOption;
  composition: PackageComposition;
}) {
  const { t } = useCommerce();
  const hasUnits = option.units !== null && option.units !== undefined;
  return (
    <span className="cm-pkg__what">
      {hasUnits ? (
        <span className="cm-pkg__units">
          <bdi className="cm-pkg__num" dir="ltr">
            {formatNumber(option.units!)}
          </bdi>
          {option.unit ? (
            <span className="cm-pkg__unit">{option.unit}</span>
          ) : null}
        </span>
      ) : (
        <span className="cm-pkg__name" dir="auto">
          {option.name}
        </span>
      )}
      {option.duration && composition !== "chip" ? (
        <span className="cm-pkg__sub">{option.duration}</span>
      ) : null}
      {option.bonusText || option.bonusUnits ? (
        <span className="cm-pkg__bonus">
          <Sparkles aria-hidden="true" />
          <bdi>
            {option.bonusText ??
              `+${formatNumber(option.bonusUnits!)} ${option.unit ?? ""} ${t.bonus}`}
          </bdi>
        </span>
      ) : null}
    </span>
  );
}

function OptionBody({
  option,
  composition,
  loading,
}: {
  option: PackageOption;
  composition: PackageComposition;
  loading?: boolean;
}) {
  const { t } = useCommerce();
  const off = !option.inStock || option.unavailable;
  return (
    <>
      {composition !== "chip" ? (
        <span className="cm-pkg__art" aria-hidden="true">
          {option.art ? (
            <Image
              src={option.art.src}
              alt=""
              fill
              sizes={composition === "row" ? "40px" : "48px"}
              className="cm-pkg__img"
            />
          ) : null}
        </span>
      ) : null}
      <What option={option} composition={composition} />
      <span className="cm-pkg__pay">
        {loading ? (
          <span className="cm-price-loading" data-size="sm" />
        ) : off ? (
          <span className="cm-pkg__off">
            {option.unavailable ? t.unavailable : t.outOfStock}
          </span>
        ) : (
          <>
            <Price
              amount={option.price}
              was={option.compareAtPrice}
              size={composition === "chip" ? "sm" : "md"}
              stack={composition !== "row"}
            />
            {composition === "row" ? (
              <DiscountTag price={option.price} was={option.compareAtPrice} />
            ) : null}
          </>
        )}
      </span>
      <span className="cm-pkg__check" aria-hidden="true">
        <Check />
      </span>
      <Flag option={option} />
    </>
  );
}

export function ListPackages({
  label,
  groups,
  composition = "tile",
  defaultValue,
  value: controlled,
  onValueChange,
  loading,
  force,
  columns,
}: {
  label: ReactNode;
  groups: PackageGroup[];
  composition?: PackageComposition;
  defaultValue?: string;
  value?: string;
  onValueChange?: (id: string) => void;
  /** Prices still loading: options keep their size, prices shimmer. */
  loading?: boolean;
  /** Review only: force a state on one option id. */
  force?: { id: string; state: "hover" | "focus" | "pressed" };
  /** Override columns: e.g. { base: 2, md: 3, lg: 4 }. */
  columns?: { base?: number; md?: number; lg?: number };
}) {
  const { dir } = useCommerce();
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const all = groups.flatMap((g) => g.options);
  const enabled = all.filter((o) => o.inStock && !o.unavailable);
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const labelId = useId();

  const select = (id: string) => {
    setInner(id);
    onValueChange?.(id);
  };
  const tabStop =
    value && enabled.some((o) => o.id === value) ? value : enabled[0]?.id;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const i = enabled.findIndex((o) => o.id === id);
    if (i < 0) return;
    const fwd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    let next = -1;
    if (e.key === fwd || e.key === "ArrowDown") next = (i + 1) % enabled.length;
    else if (e.key === back || e.key === "ArrowUp")
      next = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const target = enabled[next];
    select(target.id);
    refs.current.get(target.id)?.focus();
  };

  const style = columns
    ? ({
        ["--cols-base" as string]: columns.base ?? 2,
        ["--cols-md" as string]: columns.md ?? columns.base ?? 3,
        ["--cols-lg" as string]: columns.lg ?? columns.md ?? 4,
      } as React.CSSProperties)
    : undefined;

  return (
    <div
      className="cm-pkgs"
      role="radiogroup"
      aria-labelledby={labelId}
      data-comp={composition}
      aria-busy={loading || undefined}
    >
      <span id={labelId} className="ds-sr">
        {label}
      </span>
      {groups.map((g) => (
        <div key={g.id} className="cm-pkgs__group" role="presentation">
          {g.title ? (
            <p className="cm-pkgs__title" aria-hidden="true">
              {g.title}
            </p>
          ) : null}
          <div className="cm-pkgs__grid" role="presentation" style={style}>
            {g.options.map((o) => {
              const off = !o.inStock || !!o.unavailable;
              const checked = value === o.id;
              return (
                <button
                  key={o.id}
                  ref={(el) => {
                    if (el) refs.current.set(o.id, el);
                    else refs.current.delete(o.id);
                  }}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  aria-disabled={off || undefined}
                  aria-label={undefined}
                  tabIndex={off ? -1 : o.id === tabStop ? 0 : -1}
                  className="cm-pkg"
                  data-comp={composition}
                  data-off={
                    off ? (o.unavailable ? "unavailable" : "out") : undefined
                  }
                  data-sale={
                    o.compareAtPrice && o.compareAtPrice > o.price
                      ? ""
                      : undefined
                  }
                  data-bonus={o.bonusText || o.bonusUnits ? "" : undefined}
                  data-force={force?.id === o.id ? force.state : undefined}
                  onClick={() => !off && select(o.id)}
                  onKeyDown={(e) => onKey(e, o.id)}
                >
                  <OptionBody
                    option={o}
                    composition={composition}
                    loading={loading}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Loading placeholder with the same footprint as the real grid, so nothing jumps when packages arrive. */
export function ListPackagesSkeleton({
  count = 6,
  composition = "tile",
}: {
  count?: number;
  composition?: PackageComposition;
}) {
  return (
    <div className="cm-pkgs" data-comp={composition} aria-hidden="true">
      <div className="cm-pkgs__grid">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className="cm-pkg cm-pkg--skeleton"
            data-comp={composition}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------ AmountPackages ("amount", "amount-row") ------------------------------------------------ */

/**
 * The product page's package tiles (layout D, approved product page preview; styles pdp.css `.pdp-packs`): a group
 * switch (UC packs, Prime…) over one radiogroup of tiles. "stack" shows the amount alone, centred, the price under
 * it; "row" puts the picture beside the amount. Arrow keys move through the tiles in reading order; out-of-stock
 * tiles are skipped. The choice stays when the group changes.
 */
export function AmountPackages({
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
  tiles?: "row" | "stack";
}) {
  const { dir, t } = useCommerce();
  const [gid, setGid] = useState(groups[0].id);
  const group = groups.find((g) => g.id === gid) ?? groups[0];
  return (
    <div className="pdp-picker">
      {groups.length > 1 ? (
        <div className="pdp-groups" role="group" aria-label={t.packageGroups}>
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              className="pdp-group"
              aria-pressed={g.id === group.id}
              onClick={() => setGid(g.id)}
            >
              {g.title}
              <span className="pdp-group__n">{g.options.length}</span>
            </button>
          ))}
        </div>
      ) : null}
      <RadioP.Root
        className="pdp-packs"
        data-columns={columns}
        data-tiles={tiles}
        value={value ?? ""}
        onValueChange={onValueChange}
        aria-label={`${t.packages}: ${group.title ?? ""}`}
        dir={dir}
        loop
      >
        {group.options.map((p) => {
          const badge =
            p.badge === "POPULAR"
              ? "popular"
              : p.bestValue
                ? "bestValue"
                : undefined;
          return (
            <RadioP.Item
              key={p.id}
              value={p.id}
              disabled={!p.inStock}
              className="pdp-pack"
              data-badge={badge}
            >
              {badge ? (
                <span className="pdp-pack__badge">
                  {badge === "popular" ? t.badge.POPULAR : t.bestValue}
                </span>
              ) : null}
              <RadioP.Indicator className="pdp-pack__check">
                <Check aria-hidden="true" />
              </RadioP.Indicator>
              {p.art ? (
                <Image
                  className="pdp-pack__art"
                  src={p.art.src}
                  alt=""
                  width={44}
                  height={44}
                />
              ) : null}
              <span className="pdp-pack__title" dir="auto">
                {p.name}
              </span>
              {p.duration ? (
                <span className="pdp-pack__sub">{p.duration}</span>
              ) : null}
              {p.bonusText ? (
                <span className="pdp-pack__bonus">{p.bonusText}</span>
              ) : null}
              <span className="pdp-pack__price">
                {p.inStock ? (
                  <>
                    <Amount value={p.price} size="md" />
                    {p.compareAtPrice ? (
                      <s>
                        <Amount value={p.compareAtPrice} size="xs" muted />
                      </s>
                    ) : null}
                  </>
                ) : (
                  <span className="pdp-pack__out">{t.outOfStock}</span>
                )}
              </span>
            </RadioP.Item>
          );
        })}
      </RadioP.Root>
    </div>
  );
}
