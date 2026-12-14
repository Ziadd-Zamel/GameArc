"use client";

import { ChevronRight } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { ArtFrame, ArtPending } from "./art";
import { useCommerce } from "./i18n";
import type { CardForce } from "./product-card";
import type { CatalogueCategory } from "./types";

/**
 * CategoryCard: a category (genre) as a card. Categories never look like products: no price, no favourite, the
 * whole card is one link, and the 4:5 GameArc category artwork is shown whole and stays the dominant element.
 *
 * Approved variants (2026-12-13, all three kept; DESIGN_SYSTEM §9.1). Styles: category-card.css (`.gn`).
 * - "plate" (default): a compact frosted name plate on the artwork's lower corner; no full-width gradient
 * - "editorial": the artwork untouched, a strong title beneath with a lime rule that grows on hover
 * - "spotlight": a bento layout (the first category large, `lead`), a short scrim under each title, the count in
 *   a lime pill
 * Other variants (phase 2, kept as alternatives). Styles: commerce.css.
 * - "cover": the title on a soft navy scrim along the lower edge; "caption": the title beneath; "framed": the art
 *   inset in a light tile with a direction cue
 * - "tile": a square thumbnail with a one-line title (dense grids, phone rails)
 * - "icon": an icon instead of artwork (categories without artwork, utility groups); needs `icon`
 * - "featured": the artwork beside the description, the count and an explicit action; needs `cta`
 * Related: CategoryRow (a navigation row for menus and sheets), CategoryGrid (a laid-out list), and Shortcut (the
 * circular category shortcut).
 *
 * Usage:
 *   <CategoryGrid categories={cats} variant="editorial" countLabel={(n) => `${n} منتجات`} />
 *   <CategoryCard category={c} variant="icon" icon={<Gift />} showCount />
 */

export const CATEGORY_CARD_VARIANTS = [
  "plate",
  "editorial",
  "spotlight",
  "cover",
  "caption",
  "framed",
  "tile",
  "icon",
  "featured",
] as const;
export type CategoryCardVariant = (typeof CATEGORY_CARD_VARIANTS)[number];
export const DEFAULT_CATEGORY_CARD_VARIANT: CategoryCardVariant = "plate";

const SIZES = "(min-width: 1200px) 220px, (min-width: 768px) 25vw, 45vw";
const LEAD_SIZES = "(min-width: 768px) 50vw, 100vw";

export type CategoryCardProps = {
  category: CatalogueCategory;
  variant?: CategoryCardVariant;
  sizes?: string;
  /** Shows the product count (t.products, or countLabel). */
  showCount?: boolean;
  /** Formats the product count; setting it also shows the count. */
  countLabel?: (n: number) => string;
  /** Review pages only: shows a state without interaction. */
  force?: CardForce;
  /** spotlight only: the large lead tile. */
  lead?: boolean;
  priority?: boolean;
  /** icon only. */
  icon?: ReactNode;
  /** featured only: the action's label. */
  cta?: string;
};

export function CategoryCard({
  variant = DEFAULT_CATEGORY_CARD_VARIANT,
  ...p
}: CategoryCardProps) {
  const { t } = useCommerce();
  const n = p.showCount || p.countLabel ? p.category.productCount : undefined;
  const count = n ? (p.countLabel ?? t.products)(n) : null;
  switch (variant) {
    case "plate":
    case "editorial":
    case "spotlight":
      return <Approved {...p} variant={variant} count={count} />;
    case "tile":
      return <Tile {...p} />;
    case "icon":
      return <IconTile {...p} count={count} />;
    case "featured":
      return <Featured {...p} />;
    default:
      return <Composition {...p} composition={variant} count={count} />;
  }
}

type P = Omit<CategoryCardProps, "variant">;

/* ------------------------------------------------ plate, editorial, spotlight (approved) ------------------------------------------------ */

function Approved({
  category,
  variant,
  sizes = SIZES,
  force,
  lead,
  priority,
  count,
}: P & { variant: "plate" | "editorial" | "spotlight"; count: string | null }) {
  const cap = (
    <span className="gn__cap">
      <span className="gn__title">{category.name}</span>
      {count ? <span className="gn__count">{count}</span> : null}
    </span>
  );
  const below = variant === "editorial";
  return (
    <Link
      href={category.href}
      className="gn"
      data-variant={variant}
      data-force={force}
      data-lead={lead || undefined}
    >
      <span className="gn__media">
        {category.art ? (
          <Image
            src={category.art.src}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="gn__img"
          />
        ) : (
          <ArtPending ratio="4/5" name={category.name} />
        )}
        {/* Overlaid variants keep the caption inside the artwork box, so it moves with every state. */}
        {below ? null : cap}
      </span>
      {below ? cap : null}
    </Link>
  );
}

/** A list of categories laid out for the chosen variant (spotlight uses the bento layout, the others a grid). */
export function CategoryGrid({
  categories,
  variant = "plate",
  countLabel,
  priorityCount = 0,
}: {
  categories: CatalogueCategory[];
  variant?: "plate" | "editorial" | "spotlight";
  countLabel?: (n: number) => string;
  /** How many leading images to load eagerly (above the fold). */
  priorityCount?: number;
}) {
  return (
    <div className="gn-wrap">
      <ul className="gn-grid" data-variant={variant}>
        {categories.map((c, i) => {
          const lead = variant === "spotlight" && i === 0;
          return (
            <li key={c.slug}>
              <CategoryCard
                category={c}
                variant={variant}
                countLabel={countLabel}
                lead={lead}
                sizes={lead ? LEAD_SIZES : SIZES}
                priority={i < priorityCount}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------ Phase 2 variants ------------------------------------------------ */

function Art({
  category,
  sizes,
  className,
  ratio = "4/5",
}: {
  category: CatalogueCategory;
  sizes: string;
  className?: string;
  ratio?: "4/5" | "1/1";
}) {
  return category.art ? (
    <ArtFrame
      art={category.art}
      ratio={ratio}
      sizes={sizes}
      className={className}
    />
  ) : (
    <ArtPending ratio={ratio} name={category.name} className={className} />
  );
}

function Count({ text }: { text: string | null }) {
  return text ? <span className="cm-ccard__count">{text}</span> : null;
}

const Go = () => (
  <span className="cm-ccard__go" aria-hidden="true">
    <ChevronRight className="ds-dir" />
  </span>
);

function Composition({
  category,
  composition,
  sizes = SIZES,
  force,
  count,
}: P & { composition: "cover" | "caption" | "framed"; count: string | null }) {
  if (composition === "caption") {
    // Caption: the artwork untouched, the title beneath it.
    return (
      <Link
        href={category.href}
        className="cm-ccard"
        data-comp="caption"
        data-force={force}
      >
        <Art category={category} sizes={sizes} className="cm-ccard__art" />
        <span className="cm-ccard__cap">
          <span className="cm-ccard__title" dir="auto">
            {category.name}
          </span>
          <Count text={count} />
        </span>
      </Link>
    );
  }
  if (composition === "framed") {
    // Framed tile: artwork inset in a light tile, title row with a direction cue.
    return (
      <Link
        href={category.href}
        className="cm-ccard"
        data-comp="framed"
        data-force={force}
      >
        <Art category={category} sizes={sizes} className="cm-ccard__art" />
        <span className="cm-ccard__cap">
          <span className="cm-ccard__text">
            <span className="cm-ccard__title" dir="auto">
              {category.name}
            </span>
            <Count text={count} />
          </span>
          <Go />
        </span>
      </Link>
    );
  }
  // Cover: the title sits on a soft navy scrim along the lower edge, away from faces and logos.
  return (
    <Link
      href={category.href}
      className="cm-ccard"
      data-comp="cover"
      data-force={force}
    >
      <Art category={category} sizes={sizes} className="cm-ccard__art" />
      <span className="cm-ccard__scrim" aria-hidden="true" />
      <span className="cm-ccard__cap">
        <span className="cm-ccard__title" dir="auto">
          {category.name}
        </span>
        <Count text={count} />
      </span>
    </Link>
  );
}

/** Compact tile for dense grids and phone rails: square crop-safe thumbnail with a one-line title. */
function Tile({ category, sizes = "96px" }: P) {
  return (
    <Link href={category.href} className="cm-ctile">
      <Art category={category} sizes={sizes} className="cm-ctile__art" />
      <span className="cm-ctile__title" dir="auto">
        {category.name}
      </span>
    </Link>
  );
}

/** Icon-led tile, for categories that have no artwork (or utility groups such as "Gift cards"). */
function IconTile({ category, icon, count }: P & { count: string | null }) {
  return (
    <Link href={category.href} className="cm-citile">
      <span className="cm-citile__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="cm-citile__text">
        <span className="cm-citile__title" dir="auto">
          {category.name}
        </span>
        <Count text={count} />
      </span>
    </Link>
  );
}

/** Featured category: artwork beside a short description and an explicit action. */
function Featured({ category, cta, sizes = SIZES }: P) {
  const { t } = useCommerce();
  return (
    <article className="cm-cfeat">
      <Art category={category} sizes={sizes} className="cm-cfeat__art" />
      <div className="cm-cfeat__body">
        <h3 className="cm-cfeat__title" dir="auto">
          {category.name}
        </h3>
        {category.description ? (
          <p className="cm-cfeat__desc">{category.description}</p>
        ) : null}
        <Count
          text={
            category.productCount ? t.products(category.productCount) : null
          }
        />
        {cta ? (
          <Link
            href={category.href}
            className="ds-btn cm-cfeat__cta"
            data-variant="primary"
            data-size="md"
          >
            <span className="ds-btn__label">{cta}</span>
            <ChevronRight className="ds-dir" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}

/** Navigation row: small artwork, name, count, chevron. For menus, sheets and side navigation. */
export function CategoryRow({
  category,
  showCount,
  current,
}: {
  category: CatalogueCategory;
  showCount?: boolean;
  current?: boolean;
}) {
  const { t } = useCommerce();
  return (
    <Link
      href={category.href}
      className="cm-crow"
      aria-current={current ? "page" : undefined}
    >
      <Art
        category={category}
        sizes="48px"
        className="cm-crow__art"
        ratio="1/1"
      />
      <span className="cm-crow__text">
        <span className="cm-crow__title" dir="auto">
          {category.name}
        </span>
        {showCount && category.productCount ? (
          <Count text={t.products(category.productCount)} />
        ) : null}
      </span>
      <ChevronRight className="ds-dir cm-crow__chev" aria-hidden="true" />
    </Link>
  );
}
