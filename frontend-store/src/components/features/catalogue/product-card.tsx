"use client"

import * as React from "react"
import { ArrowUpRightIcon, ChevronRightIcon, GiftIcon, SparklesIcon, StarIcon, ZapIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { cn } from "cn"

import { ArtFrame, ArtPending, FavoriteToggle, ProductArt, type ArtRatio } from "@/components/features/catalogue/product-art"
import { KindTag, RegionList } from "@/components/features/catalogue/region"
import type { CatalogueProduct } from "@/components/features/types"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Amount, DiscountTag, FaceValue, Price, PriceUnavailable, discountPct } from "@/components/ui/price"
import { Skeleton } from "@/components/ui/skeleton"
import { Link } from "@/i18n/navigation"

/*
 * ProductCard (from the old commerce kit): the one catalogue card for gift cards and game top-ups.
 *
 * Default "floating" (approved): the finished artwork floats whole in a 4:5 tile tinted by a blurred copy of itself
 * (ProductArt); the name, a small favourite and the EGP starting price sit on the page underneath. The type badge
 * (gift card / direct top-up) and at most one promo mark sit on the tile's top band, never on the artwork.
 *
 * Alternative looks (kept as variants):
 *  - gift cards: "footer" (art over an information footer), "inset" (art in a quiet frame, face value first),
 *    "minimal" (the art is the card, name and price under it)
 *  - top-ups: "clean" (the art is the card), "cta" (a visible top-up button), "panel" (a fused navy panel)
 *  - any kind: "featured" (large art beside a description and an action), "mini" (small art and name)
 * A gift look on a top-up (or the reverse) falls back to "floating". Every look: one link per card, the favourite
 * outside it, states that never change the card's size, artwork never cropped or covered.
 *
 *   <ProductCard product={p} sizes="(min-width: 1024px) 200px, 45vw" />
 *   <ProductCard product={p} variant="featured" description={p.lead} cta={t("topUp")} sizes="40vw" />
 */
type CardForce = "hover" | "pressed" | "focus"
/** Overrides what fromPrice implies: "out" = temporarily out of stock; "unavailable" = not sold now. */
type Availability = "out" | "unavailable"

const GIFT_CARD_VARIANTS = ["floating", "footer", "inset", "minimal"] as const
const TOPUP_CARD_VARIANTS = ["floating", "clean", "cta", "panel"] as const
type ProductCardVariant = (typeof GIFT_CARD_VARIANTS)[number] | (typeof TOPUP_CARD_VARIANTS)[number] | "featured" | "mini"

type ProductCardProps = {
  product: CatalogueProduct
  variant?: ProductCardVariant
  /** Real display width of the artwork, for image loading. */
  sizes: string
  /** floating: the favourite's starting state (always shown). Other looks: shown only when set. */
  favorite?: boolean | "pressed"
  /** Review pages only: shows a state without interaction. */
  force?: CardForce
  availability?: Availability
  priority?: boolean
  /** Review pages only: marks stand-in artwork. */
  showTemporary?: boolean
  headingLevel?: "h3" | "h4"
  /** featured only. */
  description?: string
  /** featured only: the action's label. */
  cta?: string
}

const productRatio = (p: Pick<CatalogueProduct, "kind">): ArtRatio => (p.kind === "GIFT_CARD" ? "5/7" : "3/4")

function usePriceText() {
  const t = useTranslations("Store")
  const locale = useLocale()
  return { t, locale, labels: { now: t("now"), was: t("was") } }
}

function ProductCard({ variant = "floating", ...p }: ProductCardProps) {
  const gift = p.product.kind === "GIFT_CARD"
  switch (variant) {
    case "footer":
    case "inset":
    case "minimal":
      return gift ? <GiftComposition {...p} composition={variant} /> : <Floating {...p} />
    case "clean":
    case "cta":
    case "panel":
      return gift ? <Floating {...p} /> : <TopupComposition {...p} composition={variant} />
    case "featured":
      return <Featured {...p} />
    case "mini":
      return <Mini {...p} />
    default:
      return <Floating {...p} />
  }
}

type P = Omit<ProductCardProps, "variant">

/* ------------------------------------------------ floating (approved default) ------------------------------------------------ */

const corner =
  "absolute z-[2] inline-flex h-[22px] items-center gap-1 rounded-full text-[12px] leading-none font-extrabold whitespace-nowrap shadow-[0_2px_6px_rgb(4_12_32/0.25)] [&>svg]:size-3 [&>svg]:stroke-[2.4] @max-[190px]/card:top-1 @max-[190px]/card:h-5 @max-[190px]/card:text-[11px] @max-[150px]/card:top-[3px] @max-[150px]/card:h-[18px] @max-[150px]/card:[&>svg]:size-2.5 @max-[120px]/card:h-4 @max-[120px]/card:gap-0.5 @max-[120px]/card:text-[9.5px] @max-[120px]/card:[&>svg]:size-[9px]"

function Floating({ product, sizes, favorite, force, availability, priority }: P) {
  const { t, locale } = usePriceText()
  const gift = product.kind === "GIFT_CARD"
  const off = availability ?? (product.fromPrice === null ? "unavailable" : undefined)
  const pct = !off && product.fromPrice !== null ? discountPct(product.fromPrice, product.compareAtPrice) : 0

  // One mark at most: availability, then a real discount, then a hand-picked promo.
  const badge = off ? null : pct || product.promo ? (
    <span
      className={cn(
        corner,
        "top-[5px] left-1.5 px-2 @max-[190px]/card:left-1 @max-[190px]/card:px-[7px] @max-[150px]/card:left-1 @max-[150px]/card:px-1.5 @max-[120px]/card:px-[5px]",
        !gift && "top-1.5",
        pct || product.promo === "bestseller" ? "bg-lime text-navy" : "bg-royal text-white"
      )}
    >
      {pct ? null : product.promo === "bestseller" ? <StarIcon aria-hidden /> : <SparklesIcon aria-hidden />}
      {pct ? t("off", { pct }) : t(`promo.${product.promo!}`)}
    </span>
  ) : null

  return (
    <article
      data-card
      data-force={force}
      data-off={off}
      className="group/art group/card @container/card relative flex h-full min-w-0 flex-col text-fg-strong [-webkit-tap-highlight-color:transparent]"
    >
      <div
        className={cn(
          "relative isolate block overflow-hidden rounded-[16px] transition-transform duration-200 ease-out motion-reduce:transition-none",
          "group-has-[a:focus-visible]/card:shadow-[0_0_0_3px_var(--bg-page),0_0_0_5px_var(--focus-ring)] group-data-[force=focus]/card:shadow-[0_0_0_3px_var(--bg-page),0_0_0_5px_var(--focus-ring)]",
          "[[data-card]:active:not(:has([data-slot=favorite-toggle]:active))_&]:scale-[0.97] [[data-card]:active_&]:duration-[90ms] group-data-[force=pressed]/card:scale-[0.97] motion-reduce:scale-100!",
          off && "saturate-25 brightness-95"
        )}
      >
        {badge}
        {/* What the product is, always shown: the icon alone on small tiles that also carry a promo badge. */}
        <span
          className={cn(
            corner,
            "pointer-events-none top-[5px] right-1.5 min-w-[22px] justify-center ps-[7px] pe-2 text-[11px] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18),0_2px_6px_rgb(4_12_32/0.25)] backdrop-blur-[8px] backdrop-saturate-[1.4]",
            "@max-[190px]/card:right-1 @max-[190px]/card:min-w-5 @max-[190px]/card:ps-1.5 @max-[190px]/card:pe-[7px] @max-[190px]/card:text-[10.5px] @max-[150px]/card:right-1 @max-[150px]/card:min-w-[18px] @max-[150px]/card:px-0 @max-[120px]/card:min-w-4",
            badge && "@max-[190px]/card:px-0",
            gift ? "bg-[rgb(11_27_58/0.68)]" : "top-1.5 bg-[rgb(46_111_214/0.88)]"
          )}
        >
          {gift ? <GiftIcon aria-hidden className="flex-none" /> : <ZapIcon aria-hidden className="flex-none" />}
          <span className={cn("@max-[150px]/card:sr-only", badge && "@max-[190px]/card:sr-only")}>{gift ? t("gift") : t("topup")}</span>
        </span>
        {product.art ? (
          <ProductArt art={product.art} look={gift ? "gift" : "topup"} sizes={sizes} priority={priority} force={force === "hover" ? "hover" : undefined} />
        ) : (
          <ArtPending ratio="4/5" name={product.name} />
        )}
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col gap-1 px-0.5 pt-2.5">
        <div className="flex items-start gap-1.5">
          <h3 className="line-clamp-2 min-w-0 flex-1 text-[15px] leading-[1.35] font-extrabold [overflow-wrap:anywhere] transition-colors duration-150 group-hover/card:text-accent-text group-data-[force=hover]/card:text-accent-text motion-reduce:transition-none">
            <Link href={product.href} dir="auto" className="text-inherit no-underline outline-none after:absolute after:inset-0 after:z-[1]">
              {product.name}
            </Link>
          </h3>
          <FavoriteToggle name={product.name} defaultPressed={!!favorite} size="xs" />
        </div>
        <div className="flex items-center">
          {off ? (
            <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-fg-muted before:size-[7px] before:rounded-full before:bg-[#9aa5b5] data-[off=out]:before:bg-[#e08a1e]" data-off={off}>
              {off === "out" ? t("outOfStock") : t("unavailable")}
            </span>
          ) : (
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
              <span className="text-[13px] leading-[1.3] font-semibold text-fg-muted">{t("from")}</span>
              <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                {pct ? <span className="sr-only">{t("now")} </span> : null}
                <Amount value={product.fromPrice!} locale={locale} className="font-heading text-[21px] font-extrabold tracking-[-0.01em] @max-[150px]/card:text-[18px]" />
                {pct ? (
                  <s className="decoration-fg-muted">
                    <span className="sr-only">{t("was")} </span>
                    <Amount value={product.compareAtPrice!} locale={locale} size="xs" muted />
                  </s>
                ) : null}
              </span>
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

/* ------------------------------------------------ shared parts of the other looks ------------------------------------------------ */

function Art({ product, ratio, sizes, priority, showTemporary, className }: { product: CatalogueProduct; ratio: ArtRatio; sizes: string; priority?: boolean; showTemporary?: boolean; className?: string }) {
  return product.art ? (
    <ArtFrame art={product.art} ratio={ratio} sizes={sizes} priority={priority} showTemporary={showTemporary} className={className} />
  ) : (
    <ArtPending ratio={ratio} name={product.name} className={className} />
  )
}

/** The title as the card's single link, stretched over the whole card. */
function TitleLink({ product, level: H = "h3", lines = 2, className }: { product: CatalogueProduct; level?: "h3" | "h4"; lines?: 1 | 2; className?: string }) {
  return (
    <H
      className={cn(
        "overflow-hidden text-[15px] leading-[1.4] font-bold [overflow-wrap:anywhere] transition-colors duration-(--duration-fast)",
        lines === 2 ? "line-clamp-2 min-h-[2.8em]" : "line-clamp-1 min-h-[1.4em]",
        "group-not-data-[comp=panel]/card:group-hover/card:text-accent-text group-not-data-[comp=panel]/card:group-data-[force=hover]/card:text-accent-text group-data-off/card:text-fg-body",
        className
      )}
    >
      <Link href={product.href} dir="auto" className="text-inherit no-underline outline-none after:absolute after:inset-0 after:z-[1] after:rounded-[inherit]">
        {product.name}
      </Link>
    </H>
  )
}

function PriceLine({ product, availability, size = "sm", discount }: { product: CatalogueProduct; availability?: Availability; size?: "sm" | "md"; discount?: boolean }) {
  const { t, locale, labels } = usePriceText()
  if (availability === "out") return <PriceUnavailable>{t("outOfStock")}</PriceUnavailable>
  if (availability === "unavailable" || product.fromPrice === null) return <PriceUnavailable>{t("unavailable")}</PriceUnavailable>
  return (
    <Price
      amount={product.fromPrice}
      was={product.compareAtPrice}
      locale={locale}
      size={size}
      from={product.packageCount === 1 ? undefined : t("fromShort")}
      labels={labels}
      discount={discount ? { label: (pct) => t("off", { pct }) } : undefined}
      className="@max-[168px]/card:flex-col @max-[168px]/card:items-start @max-[168px]/card:gap-y-0"
    />
  )
}

/** One promotional mark at most: a real discount wins over a hand-picked promo. */
function Promo({ product, availability }: { product: CatalogueProduct; availability?: Availability }) {
  const { t, locale } = usePriceText()
  if (availability || product.fromPrice === null) return null
  if (product.compareAtPrice && product.compareAtPrice > product.fromPrice)
    return <DiscountTag price={product.fromPrice} was={product.compareAtPrice} locale={locale} label={(pct) => t("off", { pct })} />
  if (product.promo)
    return (
      <Badge promo={product.promo === "bestseller" ? "bestseller" : "new"} size="sm">
        {t(`promo.${product.promo}`)}
      </Badge>
    )
  return null
}

/** The promo mark as a tab straddling the edge between the artwork and the information. */
function Flag({ product, availability }: { product: CatalogueProduct; availability?: Availability }) {
  return (
    <span className="absolute start-2.5 -top-[11px] z-[2] inline-flex empty:hidden *:shadow-[0_0_0_2px_var(--card-surface,var(--bg-surface))]">
      <Promo product={product} availability={availability} />
    </span>
  )
}

function Fav({ product, favorite, variant }: { product: CatalogueProduct; favorite?: boolean | "pressed"; variant?: "plain" | "on-dark" }) {
  if (!favorite) return null
  return <FavoriteToggle name={product.name} defaultPressed={favorite === "pressed"} variant={variant} size="sm" />
}

/** The card shell: one family of classes; `comp` picks the look. */
function Shell({ comp, p, children }: { comp: string; p: P; children: React.ReactNode }) {
  const off = !!p.availability || p.product.fromPrice === null
  const boxed = comp === "footer" || comp === "inset" || comp === "cta" || comp === "panel"
  return (
    <article
      data-card
      data-comp={comp}
      data-force={p.force}
      data-off={off || undefined}
      className={cn(
        "group/card @container/card relative flex h-full min-w-0 flex-col text-fg-strong transition-[translate,scale,box-shadow] duration-(--duration-base) ease-out motion-reduce:transition-none",
        "has-[a:focus-visible]:rounded-[18px] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-focus-ring data-[force=focus]:rounded-[18px] data-[force=focus]:outline-2 data-[force=focus]:outline-offset-3 data-[force=focus]:outline-focus-ring",
        "[&:active:not(:has([data-slot=favorite-toggle]:active))]:scale-[0.985] data-[force=pressed]:scale-[0.985]",
        boxed && "rounded-[18px] bg-surface shadow-sm hover:-translate-y-0.5 hover:shadow-md data-[force=hover]:-translate-y-0.5 data-[force=hover]:shadow-md motion-reduce:translate-y-0!",
        (comp === "inset" || comp === "cta") && "p-1.5",
        comp === "panel" && "overflow-hidden bg-navy text-white [--card-surface:var(--color-navy)] dark:bg-raised dark:[--card-surface:var(--bg-raised)]",
        (comp === "minimal" || comp === "clean") && "has-[a:focus-visible]:rounded-[18px] has-[a:focus-visible]:outline-offset-4"
      )}
    >
      {children}
    </article>
  )
}

const artLook = {
  footer: "rounded-t-[18px] data-off:opacity-55",
  boxed: "rounded-[12px]",
  object:
    "rounded-[14px] shadow-[0_1px_2px_rgb(11_31_61/0.08),0_8px_20px_-10px_rgb(11_31_61/0.35)] transition-[translate,box-shadow] duration-(--duration-base) ease-out group-hover/card:-translate-y-0.5 group-hover/card:shadow-[0_2px_4px_rgb(11_31_61/0.08),0_16px_30px_-12px_rgb(11_31_61/0.42)] group-data-[force=hover]/card:-translate-y-0.5 motion-reduce:translate-y-0!",
}
const offArt = "group-data-off/card:opacity-55"
const body = "relative flex min-w-0 flex-1 flex-col gap-1.5"
const foot = "mt-auto flex min-h-[34px] items-center justify-between gap-2 *:first:min-w-0"
const meta = "flex min-h-[22px] min-w-0 flex-wrap items-center justify-between gap-1.5 empty:hidden"

/* ------------------------------------------------ gift card looks (5:7) ------------------------------------------------ */

/** A gift card product is a family (its denominations are packages): the face value range and a starting price. */
function GiftComposition({ composition, ...p }: P & { composition: "footer" | "inset" | "minimal" }) {
  const { product } = p
  const face = product.faceValue ? (
    <FaceValue value={product.faceValue.min} max={product.faceValue.max} currency={product.faceValue.currency} size="sm" className={composition === "inset" ? "text-[14px] text-accent-text" : undefined} />
  ) : null
  const art = (cls: string) => <Art product={product} ratio="5/7" sizes={p.sizes} priority={p.priority} showTemporary={p.showTemporary} className={cn(cls, offArt)} />

  if (composition === "inset")
    return (
      <Shell comp="inset" p={p}>
        {art(artLook.boxed)}
        <div className={cn(body, "px-1.5 pt-4 pb-0.5")}>
          <Flag product={product} availability={p.availability} />
          <div className={cn(meta, "justify-start")}>
            {face}
            <RegionList regions={product.regions} max={2} />
          </div>
          <TitleLink product={product} level={p.headingLevel} />
          <div className={foot}>
            <PriceLine product={product} availability={p.availability} />
            {p.favorite ? (
              <Fav product={product} favorite={p.favorite} />
            ) : (
              <span aria-hidden className="inline-grid size-8 flex-none place-items-center rounded-full bg-hover transition-colors group-hover/card:bg-lime group-hover/card:text-navy group-data-[force=hover]/card:bg-lime">
                <ArrowUpRightIcon className="size-4 rtl:-scale-x-100" />
              </span>
            )}
          </div>
        </div>
      </Shell>
    )

  if (composition === "minimal")
    return (
      <Shell comp="minimal" p={p}>
        {art(artLook.object)}
        <div className={cn(body, "gap-0.5 px-0.5 pt-2.5")}>
          <TitleLink product={product} level={p.headingLevel} lines={1} />
          <div className={cn(foot, "mt-0")}>
            <PriceLine product={product} availability={p.availability} size="md" />
            <Fav product={product} favorite={p.favorite} />
          </div>
          <div className={cn(meta, "justify-start")}>
            {face}
            <Promo product={product} availability={p.availability} />
          </div>
        </div>
      </Shell>
    )

  return (
    <Shell comp="footer" p={p}>
      {art(artLook.footer)}
      <div className={cn(body, "px-3 pt-3.5 pb-2.5")}>
        <Flag product={product} availability={p.availability} />
        <TitleLink product={product} level={p.headingLevel} />
        <div className={cn(meta, "justify-start")}>
          <RegionList regions={product.regions} max={2} />
          {face}
        </div>
        <div className={foot}>
          <PriceLine product={product} availability={p.availability} discount />
          <Fav product={product} favorite={p.favorite} />
        </div>
      </div>
    </Shell>
  )
}

/* ------------------------------------------------ top-up looks (3:4) ------------------------------------------------ */

/** One card per game, leading to the game's page where the package is chosen. Never one card per package. */
function TopupComposition({ composition, ...p }: P & { composition: "clean" | "cta" | "panel" }) {
  const t = useTranslations("Store")
  const { product } = p
  const unit = product.unitLabel ? (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold whitespace-nowrap text-fg-muted [&>svg]:size-[13px] [&>svg]:text-accent-text">
      <ZapIcon aria-hidden />
      <bdi>{product.unitLabel}</bdi>
    </span>
  ) : null
  const art = (cls: string) => <Art product={product} ratio="3/4" sizes={p.sizes} priority={p.priority} showTemporary={p.showTemporary} className={cn(cls, offArt)} />

  if (composition === "cta") {
    const off = !!p.availability || product.fromPrice === null
    return (
      <Shell comp="cta" p={p}>
        {art(artLook.boxed)}
        <div className={cn(body, "gap-1 px-1.5 pt-2.5 pb-1")}>
          <div className="flex items-start gap-2">
            <h3 dir="auto" className="line-clamp-2 min-h-[2.8em] flex-1 text-[15px] leading-[1.4] font-bold [overflow-wrap:anywhere] group-hover/card:text-accent-text">
              {product.name}
            </h3>
            <Fav product={product} favorite={p.favorite} />
          </div>
          <div className={cn(foot, "min-h-7 flex-wrap gap-y-0.5")}>
            <PriceLine product={product} availability={p.availability} />
            {unit}
          </div>
          <Link
            href={product.href}
            aria-label={`${off ? t("view") : t("topUp")}: ${product.name}`}
            className={cn(buttonVariants({ variant: off ? "outline" : "secondary", size: "sm" }), "mt-1 w-full no-underline after:absolute after:inset-0 after:z-[1] after:rounded-[18px]")}
          >
            {off ? t("view") : t("topUp")}
          </Link>
        </div>
      </Shell>
    )
  }

  if (composition === "panel")
    return (
      <Shell comp="panel" p={p}>
        {art("")}
        <div
          className={cn(
            body,
            "gap-1 px-3 pt-3.5 pb-2.5 text-white",
            "[&_[data-slot=amount]]:text-lime [&_[data-slot=price]>span>span:first-child]:text-[#b9c6da] [&_s_[data-slot=amount]]:text-[#b9c6da]"
          )}
        >
          <Flag product={product} availability={p.availability} />
          <TitleLink product={product} level={p.headingLevel} lines={1} className="group-data-off/card:text-[#c9d4e4]" />
          <div className={cn(foot, "[&>span]:text-[#b9c6da]")}>
            <PriceLine product={product} availability={p.availability} />
            <Fav product={product} favorite={p.favorite} variant="on-dark" />
          </div>
        </div>
      </Shell>
    )

  return (
    <Shell comp="clean" p={p}>
      {art(artLook.object)}
      <div className={cn(body, "gap-0.5 px-0.5 pt-2.5")}>
        <TitleLink product={product} level={p.headingLevel} lines={1} />
        <div className={cn(foot, "mt-0")}>
          <PriceLine product={product} availability={p.availability} />
          <Fav product={product} favorite={p.favorite} />
        </div>
        <div className={cn(meta, "justify-start")}>
          {unit}
          <Promo product={product} availability={p.availability} />
        </div>
      </div>
    </Shell>
  )
}

/* ------------------------------------------------ featured and mini ------------------------------------------------ */

/** The starting price, or "Unavailable" when nothing can be bought. */
function PriceOrNa({ product, size = "sm" }: { product: CatalogueProduct; size?: "sm" | "md" | "lg" }) {
  const { t, locale, labels } = usePriceText()
  return product.fromPrice === null ? (
    <PriceUnavailable>{t("unavailable")}</PriceUnavailable>
  ) : (
    <Price amount={product.fromPrice} was={product.compareAtPrice} locale={locale} size={size} from={product.packageCount === 1 ? undefined : t("fromShort")} labels={labels} />
  )
}

/** Featured product: large artwork beside a short description and the primary action. */
function Featured({ product, description, cta, sizes }: P) {
  const ratio = productRatio(product)
  return (
    <article className="flex flex-wrap items-center gap-4 rounded-[22px] bg-surface p-1.5 shadow-sm">
      <div className="mx-auto max-w-60 flex-[1_1_180px]">
        {product.art ? <ArtFrame art={product.art} ratio={ratio} sizes={sizes} className="rounded-[18px]" /> : <ArtPending ratio={ratio} name={product.name} className="rounded-[18px]" />}
      </div>
      <div className="flex min-w-0 flex-[1_1_280px] flex-col items-start gap-2.5 px-3 pt-1 pb-3.5">
        <KindTag kind={product.kind} size="md" />
        <h3 dir="auto" className="font-heading text-[26px] leading-[1.2] font-semibold text-fg-strong">
          {product.name}
        </h3>
        {description ? <p className="text-[14px] leading-[1.75] text-fg-body">{description}</p> : null}
        <RegionList regions={product.regions} max={4} size="md" codeOnly={false} />
        <div className="mt-1.5 flex w-full flex-wrap items-center justify-between gap-3">
          <PriceOrNa product={product} size="lg" />
          {cta ? (
            <Link href={product.href} className={cn(buttonVariants({ size: "lg" }), "no-underline")}>
              {cta}
              <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}

/** Recently viewed: artwork and name only, small, for a quiet rail. */
function Mini({ product, sizes }: P) {
  const ratio = productRatio(product)
  return (
    <Link href={product.href} className="group/mini flex w-24 flex-col gap-1.5 rounded-[12px] text-fg-strong no-underline outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus-ring">
      {product.art ? <ArtFrame art={product.art} ratio={ratio} sizes={sizes} className="rounded-[12px]" /> : <ArtPending ratio={ratio} name={product.name} className="rounded-[12px]" />}
      <span dir="auto" className="line-clamp-2 text-[13px] leading-[1.35] font-semibold group-hover/mini:text-accent-text">
        {product.name}
      </span>
    </Link>
  )
}

/* ------------------------------------------------ loading ------------------------------------------------ */

/** Skeleton with the footprint of a card: "floating" (default) or a boxed look. */
function ProductCardSkeleton({ ratio = "4/5", variant = "floating" }: { ratio?: "4/5" | "5/7" | "3/4"; variant?: ProductCardVariant }) {
  if (variant === "floating")
    return (
      <div aria-hidden className="flex flex-col gap-2.5">
        <Skeleton className="aspect-[4/5] rounded-[16px]" />
        <Skeleton className="h-3.5 w-[78%]" />
        <Skeleton className="h-5 w-[46%]" />
      </div>
    )
  return (
    <div aria-hidden className="flex flex-col overflow-hidden rounded-[18px] bg-surface shadow-sm">
      <Skeleton className={cn("rounded-none", ratio === "5/7" ? "aspect-[5/7]" : ratio === "3/4" ? "aspect-[3/4]" : "aspect-[4/5]")} />
      <div className="flex flex-col gap-2.5 p-3.5 px-3">
        <Skeleton className="h-[13px] w-[78%]" />
        <Skeleton className="h-[13px] w-[46%]" />
      </div>
    </div>
  )
}

export { GIFT_CARD_VARIANTS, PriceOrNa, ProductCard, ProductCardSkeleton, TOPUP_CARD_VARIANTS, productRatio }
export type { Availability, CardForce, ProductCardProps, ProductCardVariant }
