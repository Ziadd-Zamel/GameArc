"use client"

import * as React from "react"
import Image from "next/image"
import { ChevronRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "cn"

import { ArtFrame, ArtPending } from "@/components/features/catalogue/product-art"
import type { CardForce } from "@/components/features/catalogue/product-card"
import type { CatalogueCategory } from "@/components/features/types"
import { buttonVariants } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"

/*
 * CategoryCard (from the old commerce kit): a category as a card. Categories never look like products: no price, no
 * favourite, the whole card is one link, and the 4:5 category artwork is shown whole and stays dominant.
 * Approved looks:
 *  - "plate" (default): a compact frosted name plate on the artwork's lower corner
 *  - "editorial": the artwork untouched, a strong title beneath with a lime rule that grows on hover
 *  - "spotlight": the bento layout (the first category large, `lead`), a short scrim under each title, the count in
 *    a lime pill
 * Alternative looks: "cover" (title on a soft navy scrim), "caption" (title beneath), "framed" (art inset in a light
 * tile with a direction cue), "tile" (square thumbnail and a one-line title), "icon" (an icon instead of artwork;
 * needs `icon`), "featured" (artwork beside the description and an action; needs `cta`).
 * Related: CategoryGrid (a laid-out list) and CategoryRow (a navigation row for menus and sheets).
 */
const CATEGORY_CARD_VARIANTS = ["plate", "editorial", "spotlight", "cover", "caption", "framed", "tile", "icon", "featured"] as const
type CategoryCardVariant = (typeof CATEGORY_CARD_VARIANTS)[number]

const SIZES = "(min-width: 1200px) 220px, (min-width: 768px) 25vw, 45vw"
const LEAD_SIZES = "(min-width: 768px) 50vw, 100vw"

type CategoryCardProps = {
  category: CatalogueCategory
  variant?: CategoryCardVariant
  sizes?: string
  /** Shows the product count. */
  showCount?: boolean
  /** Review pages only: shows a state without interaction. */
  force?: CardForce
  /** spotlight only: the large lead tile. */
  lead?: boolean
  priority?: boolean
  /** icon only. */
  icon?: React.ReactNode
  /** featured only: the action's label. */
  cta?: string
}

function CategoryCard({ variant = "plate", ...p }: CategoryCardProps) {
  const t = useTranslations("Store")
  const n = p.showCount ? p.category.productCount : undefined
  const count = n ? t("products", { n }) : null
  switch (variant) {
    case "plate":
    case "editorial":
    case "spotlight":
      return <Approved {...p} variant={variant} count={count} />
    case "tile":
      return <Tile {...p} />
    case "icon":
      return <IconTile {...p} count={count} />
    case "featured":
      return <Featured {...p} />
    default:
      return <Composition {...p} composition={variant} count={count} />
  }
}

type P = Omit<CategoryCardProps, "variant">

/* ------------------------------------------------ plate, editorial, spotlight (approved) ------------------------------------------------ */

function Approved({ category, variant, sizes = SIZES, force, lead, priority, count }: P & { variant: "plate" | "editorial" | "spotlight"; count: string | null }) {
  const below = variant === "editorial"
  const cap = (
    <span
      className={cn(
        variant === "plate" &&
          "absolute start-2.5 bottom-2.5 z-[1] flex max-w-[calc(100%-20px)] flex-col rounded-[12px] bg-[rgb(9_20_44/0.62)] px-3 pt-[7px] pb-2 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] backdrop-blur-[10px] backdrop-saturate-[1.4] transition-shadow duration-200 group-hover/cat:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),inset_3px_0_0_var(--color-lime)] group-data-[force=hover]/cat:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),inset_3px_0_0_var(--color-lime)] rtl:group-hover/cat:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),inset_-3px_0_0_var(--color-lime)] rtl:group-data-[force=hover]/cat:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),inset_-3px_0_0_var(--color-lime)]",
        variant === "editorial" && "flex flex-col items-start gap-1.5 px-0.5 pt-3",
        variant === "spotlight" && "absolute inset-x-0 bottom-0 z-[1] flex items-end justify-between gap-2 px-3.5 py-3 text-white group-data-lead/cat:px-[22px] group-data-lead/cat:py-5"
      )}
    >
      <span
        className={cn(
          "font-heading leading-[1.25] font-extrabold [overflow-wrap:anywhere]",
          variant === "plate" && "text-[15px]",
          variant === "editorial" &&
            "relative pb-2 text-[18px] text-fg-strong after:absolute after:start-0 after:bottom-0 after:h-[3px] after:w-[22px] after:rounded-[3px] after:bg-lime after:transition-[width] after:duration-[260ms] group-hover/cat:after:w-full group-data-[force=hover]/cat:after:w-full motion-reduce:after:transition-none",
          variant === "spotlight" && "text-[18px] [text-shadow:0_1px_2px_rgb(0_0_0/0.45)] group-data-lead/cat:text-[28px]"
        )}
      >
        {category.name}
      </span>
      {count ? (
        <span
          className={cn(
            "text-[13px] font-semibold",
            variant === "plate" && "text-[#c8ec74]",
            variant === "editorial" && "text-fg-muted",
            variant === "spotlight" && "flex-none rounded-full bg-lime px-[9px] py-[3px] text-[12px] font-extrabold text-navy"
          )}
        >
          {count}
        </span>
      ) : null}
    </span>
  )
  return (
    <Link
      href={category.href}
      data-force={force}
      data-lead={lead || undefined}
      className="group/cat relative flex h-full min-w-0 flex-col rounded-[18px] text-fg-strong no-underline outline-none [-webkit-tap-highlight-color:transparent]"
    >
      <span
        className={cn(
          "relative isolate block aspect-[4/5] overflow-hidden rounded-[18px] bg-[#142443] transition-[translate,scale,box-shadow] duration-[260ms] ease-out motion-reduce:transition-none",
          "group-focus-visible/cat:shadow-[0_0_0_3px_var(--bg-page),0_0_0_5px_var(--focus-ring)]! group-data-[force=focus]/cat:shadow-[0_0_0_3px_var(--bg-page),0_0_0_5px_var(--focus-ring)]!",
          "group-active/cat:scale-[0.975] group-active/cat:duration-[90ms] group-data-[force=pressed]/cat:scale-[0.975]",
          variant === "plate" && "shadow-[0_12px_24px_-16px_rgb(11_26_58/0.6)]",
          variant === "editorial" &&
            "shadow-[0_10px_22px_-16px_rgb(11_26_58/0.55)] group-hover/cat:-translate-y-[5px] group-hover/cat:shadow-[0_22px_30px_-18px_rgb(11_26_58/0.6)] group-data-[force=hover]/cat:-translate-y-[5px] motion-reduce:translate-y-0!",
          variant === "spotlight" &&
            "group-hover/cat:shadow-[0_0_0_2px_var(--color-lime)] group-data-[force=hover]/cat:shadow-[0_0_0_2px_var(--color-lime)] group-data-lead/cat:@min-[620px]/grid:aspect-auto group-data-lead/cat:@min-[620px]/grid:h-full after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[34%] after:bg-[linear-gradient(180deg,rgb(6_14_32/0)_0%,rgb(6_14_32/0.78)_100%)]"
        )}
      >
        {category.art ? (
          <Image
            src={category.art.src}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className={cn(
              "object-cover transition-[scale] duration-[600ms] ease-out motion-reduce:transition-none",
              variant !== "editorial" && "group-hover/cat:scale-105 group-data-[force=hover]/cat:scale-105 motion-reduce:scale-100!"
            )}
          />
        ) : (
          <ArtPending ratio="4/5" name={category.name} />
        )}
        {below ? null : cap}
      </span>
      {below ? cap : null}
    </Link>
  )
}

/** Categories laid out for the chosen look (spotlight uses the bento layout, the others a grid). */
function CategoryGrid({
  categories,
  variant = "plate",
  showCount,
  priorityCount = 0,
  className,
}: {
  categories: CatalogueCategory[]
  variant?: "plate" | "editorial" | "spotlight"
  showCount?: boolean
  /** How many leading images to load eagerly (above the fold). */
  priorityCount?: number
  className?: string
}) {
  const spot = variant === "spotlight"
  return (
    <div className={cn("@container/grid min-w-0", className)}>
      <ul
        className={cn(
          "grid grid-cols-2 gap-x-3.5 gap-y-[22px] @min-[520px]/grid:grid-cols-3 @min-[520px]/grid:gap-x-[18px] @min-[520px]/grid:gap-y-[26px] @min-[740px]/grid:grid-cols-4 @min-[940px]/grid:grid-cols-5 @min-[940px]/grid:gap-x-[22px] @min-[940px]/grid:gap-y-[30px] *:flex *:min-w-0 *:flex-col",
          spot && "gap-3! @min-[620px]/grid:grid-cols-4 @min-[620px]/grid:gap-4! @min-[940px]/grid:grid-cols-4 *:first:col-span-full @min-[620px]/grid:*:first:col-span-2 @min-[620px]/grid:*:first:row-span-2"
        )}
      >
        {categories.map((c, i) => {
          const lead = spot && i === 0
          return (
            <li key={c.slug}>
              <CategoryCard category={c} variant={variant} showCount={showCount} lead={lead} sizes={lead ? LEAD_SIZES : SIZES} priority={i < priorityCount} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ------------------------------------------------ alternative looks ------------------------------------------------ */

function Art({ category, sizes, className, ratio = "4/5" }: { category: CatalogueCategory; sizes: string; className?: string; ratio?: "4/5" | "1/1" }) {
  return category.art ? <ArtFrame art={category.art} ratio={ratio} sizes={sizes} className={className} /> : <ArtPending ratio={ratio} name={category.name} className={className} />
}

const countCls = "text-[13px] font-medium text-fg-muted"
const titleCls = "font-heading text-[18px] leading-[1.3] font-bold [overflow-wrap:anywhere]"
const shell = "group/cat relative flex h-full min-w-0 flex-col rounded-[18px] text-fg-strong no-underline outline-none transition-[translate] duration-(--duration-base) ease-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-offset-3 data-[force=focus]:outline-focus-ring motion-reduce:transition-none"

function Composition({ category, composition, sizes = SIZES, force, count }: P & { composition: "cover" | "caption" | "framed"; count: string | null }) {
  if (composition === "caption")
    return (
      <Link href={category.href} data-force={force} className={cn(shell, "hover:-translate-y-0.5 data-[force=hover]:-translate-y-0.5")}>
        <Art category={category} sizes={sizes} className="rounded-[18px] shadow-sm" />
        <span className="flex flex-col items-center px-1 pt-2.5 text-center">
          <span dir="auto" className={cn(titleCls, "group-hover/cat:text-accent-text")}>
            {category.name}
          </span>
          {count ? <span className={countCls}>{count}</span> : null}
        </span>
      </Link>
    )
  if (composition === "framed")
    return (
      <Link href={category.href} data-force={force} className={cn(shell, "bg-surface p-1.5 shadow-sm hover:-translate-y-0.5 data-[force=hover]:-translate-y-0.5")}>
        <Art category={category} sizes={sizes} className="rounded-[12px]" />
        <span className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1">
          <span className="flex min-w-0 flex-col">
            <span dir="auto" className={cn(titleCls, "text-[15px]")}>
              {category.name}
            </span>
            {count ? <span className={countCls}>{count}</span> : null}
          </span>
          <span aria-hidden className="inline-grid size-[30px] flex-none place-items-center rounded-full bg-hover transition-colors group-hover/cat:bg-lime group-hover/cat:text-navy group-data-[force=hover]/cat:bg-lime group-data-[force=hover]/cat:text-navy">
            <ChevronRightIcon className="size-4 rtl:-scale-x-100" />
          </span>
        </span>
      </Link>
    )
  return (
    <Link href={category.href} data-force={force} className={cn(shell, "isolate overflow-hidden shadow-sm")}>
      <Art
        category={category}
        sizes={sizes}
        className="[&_img]:transition-[scale] [&_img]:duration-(--duration-slow) [&_img]:ease-out group-hover/cat:[&_img]:scale-[1.03] group-data-[force=hover]/cat:[&_img]:scale-[1.03] motion-reduce:[&_img]:scale-100!"
      />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-[45%] bottom-0 z-[1] bg-[linear-gradient(180deg,rgb(7_16_32/0)_0%,rgb(7_16_32/0.55)_45%,rgb(7_16_32/0.9)_100%)]" />
      <span className="absolute inset-x-0 bottom-0 z-[2] flex flex-col gap-0.5 p-3.5 text-white">
        <span dir="auto" className={cn(titleCls, "text-white [text-shadow:0_1px_2px_rgb(7_16_32/0.5)]")}>
          {category.name}
        </span>
        {count ? <span className={cn(countCls, "text-[#dbe4f2]")}>{count}</span> : null}
      </span>
    </Link>
  )
}

/** Compact tile for dense grids and phone rails: a square thumbnail with a one-line title. */
function Tile({ category, sizes = "96px" }: P) {
  return (
    <Link href={category.href} className="flex min-w-0 flex-col items-center gap-2 rounded-[16px] text-fg-strong no-underline outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus-ring">
      <Art category={category} sizes={sizes} className="rounded-[16px]" />
      <span dir="auto" className="text-center text-[14px] leading-[1.35] font-bold">
        {category.name}
      </span>
    </Link>
  )
}

/** Icon-led tile, for categories without artwork (or utility groups such as "Gift cards"). */
function IconTile({ category, icon, count }: P & { count: string | null }) {
  return (
    <Link
      href={category.href}
      className="flex min-h-[72px] items-center gap-3 rounded-[18px] bg-surface px-3.5 py-3 text-fg-strong no-underline shadow-sm outline-none transition-shadow duration-(--duration-base) hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
    >
      <span aria-hidden className="grid size-11 flex-none place-items-center rounded-[12px] bg-lime-subtle text-lime-text [&>svg]:size-[22px]">
        {icon}
      </span>
      <span className="flex min-w-0 flex-col">
        <span dir="auto" className="text-[15px] font-bold">
          {category.name}
        </span>
        {count ? <span className={countCls}>{count}</span> : null}
      </span>
    </Link>
  )
}

/** Featured category: artwork beside a short description and an explicit action. */
function Featured({ category, cta, sizes = SIZES }: P) {
  const t = useTranslations("Store")
  return (
    <article className="flex flex-wrap items-center gap-4 rounded-[22px] bg-surface p-1.5 shadow-sm">
      <Art category={category} sizes={sizes} className="mx-auto max-w-60 flex-[1_1_180px] rounded-[18px]" />
      <div className="flex min-w-0 flex-[1_1_240px] flex-col items-start gap-2.5 px-3 pt-1 pb-3.5">
        <h3 dir="auto" className="font-heading text-[24px] leading-[1.25] font-semibold text-fg-strong">
          {category.name}
        </h3>
        {category.description ? <p className="line-clamp-5 text-[14px] leading-[1.75] text-fg-body">{category.description}</p> : null}
        {category.productCount ? <span className={countCls}>{t("products", { n: category.productCount })}</span> : null}
        {cta ? (
          <Link href={category.href} className={cn(buttonVariants(), "mt-1.5 no-underline")}>
            {cta}
            <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
          </Link>
        ) : null}
      </div>
    </article>
  )
}

/** Navigation row: small artwork, name, count, chevron. For menus, sheets and side navigation. */
function CategoryRow({ category, showCount, current }: { category: CatalogueCategory; showCount?: boolean; current?: boolean }) {
  const t = useTranslations("Store")
  return (
    <Link
      href={category.href}
      aria-current={current ? "page" : undefined}
      className="group/crow flex min-h-[60px] items-center gap-3 rounded-[14px] py-1.5 ps-1.5 pe-3 text-fg-strong no-underline outline-none hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring aria-[current=page]:bg-accent-subtle"
    >
      <Art category={category} sizes="48px" ratio="1/1" className="w-12 flex-none rounded-[12px]" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span dir="auto" className="text-[15px] font-bold group-aria-[current=page]/crow:text-accent-text">
          {category.name}
        </span>
        {showCount && category.productCount ? <span className={countCls}>{t("products", { n: category.productCount })}</span> : null}
      </span>
      <ChevronRightIcon aria-hidden className="size-[18px] text-fg-muted rtl:-scale-x-100" />
    </Link>
  )
}

export { CATEGORY_CARD_VARIANTS, CategoryCard, CategoryGrid, CategoryRow }
export type { CategoryCardVariant }
