"use client"

import * as React from "react"
import Image from "next/image"
import { ChevronRightIcon, GiftIcon, Trash2Icon, ZapIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { cn } from "cn"

import { ArtFrame, ArtPending, FavoriteToggle } from "@/components/features/catalogue/product-art"
import { PriceOrNa, productRatio, type CardForce } from "@/components/features/catalogue/product-card"
import { KindTag, RegionList } from "@/components/features/catalogue/region"
import type { CatalogueProduct } from "@/components/features/types"
import { Button } from "@/components/ui/button"
import { Highlight } from "@/components/ui/combobox"
import { Price } from "@/components/ui/price"
import { Link } from "@/i18n/navigation"

/*
 * ProductRow (from the old commerce kit): a product as one list item, thumbnail beside the text, for search, menus,
 * sidebars and favourites. Grid cards are ProductCard. Every look is one link; extra buttons (favourite, remove) sit
 * beside it, never inside it.
 *  - "search" (default, approved): the artwork whole, the name with the matched part marked, what it is, where it
 *    works and the starting price, then a direction chevron.
 *  - "dense": name, category and price in a tight row (suggestion panels).
 *  - "compact": thumbnail beside name and price (phone lists, related products).
 *  - "horizontal": a wider row with the type, regions and an optional favourite (sidebars).
 *  - "recommended": the compact row with the category above the name ("you may also like").
 *  - "wishlist": a row with a remove button beside the link (needs `removeLabel`).
 * "search" and "dense" render an <li>: put them in a <ul>. The others render an <article>.
 */
type ProductRowVariant = "search" | "dense" | "compact" | "horizontal" | "recommended" | "wishlist"

function ProductRow({
  product,
  variant = "search",
  query,
  force,
  favorite,
  onRemove,
}: {
  product: CatalogueProduct
  variant?: ProductRowVariant
  /** search, dense: marks the matched part of the name. */
  query?: string
  /** search: review pages only. */
  force?: CardForce
  /** horizontal: shows the favourite. */
  favorite?: boolean
  /** wishlist: the remove button's action. */
  onRemove?: () => void
}) {
  switch (variant) {
    case "dense":
      return <Dense product={product} query={query} />
    case "compact":
    case "horizontal":
    case "recommended":
    case "wishlist":
      return <VCard product={product} variant={variant} favorite={favorite} onRemove={onRemove} />
    default:
      return <Search product={product} query={query} force={force} />
  }
}

const mark = "[&_mark]:rounded-[3px] [&_mark]:bg-lime-subtle [&_mark]:text-inherit [&_mark]:shadow-[0_0_0_1px_var(--lime-subtle)]"

/** A list for "search" rows. */
function ProductRowList({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("flex flex-col gap-0.5", className)} {...props} />
}

function Search({ product, query, force }: { product: CatalogueProduct; query?: string; force?: CardForce }) {
  const t = useTranslations("Store")
  const locale = useLocale()
  const off = product.fromPrice === null
  const gift = product.kind === "GIFT_CARD"
  return (
    <li data-force={force} data-off={off || undefined} className="group/row">
      <Link
        href={product.href}
        className={cn(
          "flex min-h-[72px] items-center gap-3 rounded-[18px] px-2.5 py-2 text-fg-strong no-underline outline-none transition-[background-color,scale] duration-(--duration-fast) ease-out motion-reduce:transition-none",
          "hover:bg-hover group-data-[force=hover]/row:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring group-data-[force=focus]/row:outline-2 group-data-[force=focus]/row:-outline-offset-2 group-data-[force=focus]/row:outline-focus-ring",
          "active:scale-[0.985] active:bg-hover group-data-[force=pressed]/row:scale-[0.985] group-data-[force=pressed]/row:bg-hover"
        )}
      >
        <span className={cn("grid h-14 flex-none place-items-center overflow-hidden rounded-[8px] bg-hover", gift ? "w-10" : "w-11")}>
          {product.art ? (
            <Image src={product.art.src} alt="" width={product.art.width} height={product.art.height} sizes="56px" className="size-full object-contain group-data-off/row:opacity-60 group-data-off/row:grayscale" />
          ) : gift ? (
            <GiftIcon aria-hidden className="size-5 text-fg-muted" />
          ) : (
            <ZapIcon aria-hidden className="size-5 text-fg-muted" />
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-[5px]">
          <span dir="auto" className={cn("line-clamp-2 text-[15px] leading-[1.35] font-bold transition-colors group-hover/row:text-accent-text group-data-[force=hover]/row:text-accent-text", mark)}>
            <Highlight text={product.name} q={query ?? ""} />
          </span>
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] font-semibold text-fg-muted">
            <span className={cn("inline-flex items-center gap-1 [&>svg]:size-[13px]", gift ? "text-fg-body" : "text-accent-text")}>
              {gift ? <GiftIcon aria-hidden /> : <ZapIcon aria-hidden />}
              {gift ? t("gift") : t("topup")}
            </span>
            <RegionList regions={product.regions} variant="summary" />
          </span>
        </span>
        <span className="flex flex-none items-center gap-1.5 text-end">
          {off ? (
            <span className="text-[13px] font-semibold text-fg-muted">{t("unavailable")}</span>
          ) : (
            <Price
              amount={product.fromPrice!}
              was={product.compareAtPrice}
              locale={locale}
              size="sm"
              from={product.packageCount === 1 ? undefined : t("fromShort")}
              labels={{ now: t("now"), was: t("was") }}
              stack
              className="items-end"
            />
          )}
          <ChevronRightIcon aria-hidden className="size-[18px] text-fg-muted rtl:-scale-x-100" />
        </span>
      </Link>
    </li>
  )
}

function Thumb({ product, width }: { product: CatalogueProduct; width: number }) {
  const ratio = productRatio(product)
  return (
    <span className="block flex-none group-data-off/row:opacity-55" style={{ width }}>
      {product.art ? <ArtFrame art={product.art} ratio={ratio} sizes={`${width}px`} className="rounded-[10px]" /> : <ArtPending ratio={ratio} name={product.name} className="rounded-[10px]" />}
    </span>
  )
}

function Dense({ product, query }: { product: CatalogueProduct; query?: string }) {
  return (
    <li className="relative flex items-center gap-3 rounded-[14px] px-2.5 py-2 hover:bg-hover has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-focus-ring">
      <Thumb product={product} width={44} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Link href={product.href} dir="auto" className={cn("truncate text-[15px] font-bold text-fg-strong no-underline outline-none after:absolute after:inset-0 after:rounded-[14px]", mark)}>
          <Highlight text={product.name} q={query ?? ""} />
        </Link>
        {product.category ? <span className="text-[13px] text-fg-muted">{product.category.name}</span> : null}
      </span>
      <PriceOrNa product={product} />
    </li>
  )
}

function VCard({ product, variant, favorite, onRemove }: { product: CatalogueProduct; variant: "compact" | "horizontal" | "recommended" | "wishlist"; favorite?: boolean; onRemove?: () => void }) {
  const t = useTranslations("Store")
  const off = variant !== "recommended" && product.fromPrice === null
  return (
    <article
      data-off={off || undefined}
      className={cn(
        "group/row relative flex min-w-0 items-center gap-3 rounded-[16px] p-2 pe-3 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus-ring",
        variant === "compact" ? "p-1.5 hover:bg-hover" : "bg-surface shadow-sm transition-shadow duration-(--duration-base) hover:shadow-md"
      )}
    >
      <Thumb product={product} width={variant === "compact" ? 56 : variant === "horizontal" ? 84 : 64} />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        {variant === "horizontal" ? <KindTag kind={product.kind} /> : null}
        {variant === "recommended" && product.category ? <span className="text-[12px] font-semibold text-fg-muted">{product.category.name}</span> : null}
        <h3 className="line-clamp-2 text-[15px] leading-[1.35] font-bold text-fg-strong transition-colors group-hover/row:text-accent-text">
          <Link href={product.href} dir="auto" className="text-inherit no-underline outline-none after:absolute after:inset-0 after:z-[1] after:rounded-[16px]">
            {product.name}
          </Link>
        </h3>
        {variant === "horizontal" ? <RegionList regions={product.regions} max={3} /> : null}
        {variant === "wishlist" ? <RegionList regions={product.regions} max={2} /> : null}
        <PriceOrNa product={product} size={variant === "horizontal" ? "md" : "sm"} />
      </div>
      {variant === "horizontal" && favorite ? (
        <div className="relative z-[2] self-start">
          <FavoriteToggle name={product.name} size="sm" />
        </div>
      ) : null}
      {variant === "wishlist" ? (
        <div className="relative z-[2] self-start">
          <Button variant="ghost" size="icon-sm" aria-label={t("removeFav", { name: product.name })} onClick={onRemove}>
            <Trash2Icon aria-hidden />
          </Button>
        </div>
      ) : null}
    </article>
  )
}

export { ProductRow, ProductRowList }
export type { ProductRowVariant }
