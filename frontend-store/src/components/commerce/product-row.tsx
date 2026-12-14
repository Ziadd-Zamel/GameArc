"use client";

import { ChevronRight, Gift, Trash2, Zap } from "lucide-react";
import Image from "next/image";
import { IconButton } from "@/components/ds/button";
import { Link } from "@/i18n/navigation";
import { ArtFrame, ArtPending, FavoriteToggle } from "./art";
import { useCommerce } from "./i18n";
import { KindTag, RegionList } from "./meta";
import { Price } from "./price";
import { PriceOrNa, productRatio, type CardForce } from "./product-card";
import type { CatalogueProduct } from "./types";

/**
 * ProductRow: a product as one list item (thumbnail beside the text), for search, menus, sidebars and favourites.
 * Grid cards are ProductCard. Every variant is one link; extra buttons (favourite, remove) sit beside it, never in it.
 *
 * - "search" (default, approved): the artwork whole at its ratio, the name with the matched part marked, what it is,
 *   where it works and the starting price, then a direction chevron. Styles: storefront.css (`.sf-sr`).
 * - "dense": name, category and price in a tight row (suggestion panels). Styles: commerce.css (`.cm-srow`).
 * - "compact": thumbnail beside name and price (phone lists, related products).
 * - "horizontal": a wider row with the type, regions and an optional favourite (sidebars).
 * - "recommended": the compact row with the category above the name ("you may also like").
 * - "wishlist": a row with a remove button beside the link.
 * "compact" to "wishlist" use `.cm-vcard` in commerce.css.
 *
 * "search" and "dense" render an <li>: put them in a <ul>. The others render an <article>.
 */

export type ProductRowVariant =
  "search" | "dense" | "compact" | "horizontal" | "recommended" | "wishlist";

export function ProductRow({
  product,
  variant = "search",
  query,
  force,
  favorite,
  onRemove,
}: {
  product: CatalogueProduct;
  variant?: ProductRowVariant;
  /** search, dense: marks the matched part of the name. */
  query?: string;
  /** search: review pages only. */
  force?: CardForce;
  /** horizontal: shows the favourite. */
  favorite?: boolean;
  /** wishlist: the remove button's action. */
  onRemove?: () => void;
}) {
  switch (variant) {
    case "dense":
      return <Dense product={product} query={query} />;
    case "compact":
    case "horizontal":
    case "recommended":
    case "wishlist":
      return (
        <VCard
          product={product}
          variant={variant}
          favorite={favorite}
          onRemove={onRemove}
        />
      );
    default:
      return <Search product={product} query={query} force={force} />;
  }
}

/** Marks the matched part of a name (case-insensitive for Latin, exact for Arabic). */
export function Highlight({ text, query }: { text: string; query?: string }) {
  if (!query) return <>{text}</>;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="cm-mark">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

/* ------------------------------------------------ search (approved) ------------------------------------------------ */

function Search({
  product,
  query,
  force,
}: {
  product: CatalogueProduct;
  query?: string;
  force?: CardForce;
}) {
  const { t, locale } = useCommerce();
  const off = product.fromPrice === null;
  const gift = product.kind === "GIFT_CARD";
  return (
    <li className="sf-sr" data-off={off || undefined} data-force={force}>
      <Link
        href={product.href}
        className="sf-sr__link"
        aria-describedby={undefined}
      >
        <span className="sf-sr__thumb" data-ratio={gift ? "5/7" : "3/4"}>
          {product.art ? (
            <Image
              src={product.art.src}
              alt=""
              width={product.art.width}
              height={product.art.height}
              sizes="56px"
            />
          ) : (
            <span className="sf-sr__none" aria-hidden="true">
              {gift ? <Gift /> : <Zap />}
            </span>
          )}
        </span>
        <span className="sf-sr__text">
          <span className="sf-sr__name" dir="auto">
            <Highlight text={product.name} query={query} />
          </span>
          <span className="sf-sr__meta">
            <span className="sf-sr__kind" data-kind={gift ? "gift" : "topup"}>
              {gift ? <Gift aria-hidden="true" /> : <Zap aria-hidden="true" />}
              {gift ? t.gift : t.topup}
            </span>
            <RegionList regions={product.regions} variant="summary" />
          </span>
        </span>
        <span className="sf-sr__end">
          {off ? (
            <span className="sf-sr__na">
              {locale === "ar" ? "غير متاح حاليًا" : "Unavailable"}
            </span>
          ) : (
            <Price
              amount={product.fromPrice!}
              was={product.compareAtPrice}
              from={product.packageCount !== 1}
              size="sm"
              stack
            />
          )}
          <ChevronRight className="ds-dir sf-sr__go" aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

/* ------------------------------------------------ dense ------------------------------------------------ */

function Thumb({
  product,
  width,
}: {
  product: CatalogueProduct;
  width: number;
}) {
  const ratio = productRatio(product) as "5/7" | "3/4";
  return (
    <span className="cm-thumb" style={{ width }}>
      {product.art ? (
        <ArtFrame art={product.art} ratio={ratio} sizes={`${width}px`} />
      ) : (
        <ArtPending ratio={ratio} name={product.name} />
      )}
    </span>
  );
}

function Dense({
  product,
  query,
}: {
  product: CatalogueProduct;
  query?: string;
}) {
  return (
    <li className="cm-srow">
      <Thumb product={product} width={44} />
      <span className="cm-srow__text">
        <Link href={product.href} className="cm-link cm-srow__title" dir="auto">
          <Highlight text={product.name} query={query} />
        </Link>
        <span className="cm-srow__sub">{product.category?.name}</span>
      </span>
      <PriceOrNa product={product} />
    </li>
  );
}

/* ------------------------------------------------ compact, horizontal, recommended, wishlist ------------------------------------------------ */

function VCard({
  product,
  variant,
  favorite,
  onRemove,
}: {
  product: CatalogueProduct;
  variant: "compact" | "horizontal" | "recommended" | "wishlist";
  favorite?: boolean;
  onRemove?: () => void;
}) {
  const { locale } = useCommerce();
  const title = (
    <h3 className="cm-vcard__title">
      <Link href={product.href} className="cm-link" dir="auto">
        {product.name}
      </Link>
    </h3>
  );
  const off =
    variant !== "recommended" && product.fromPrice === null ? "" : undefined;
  return (
    <article className="cm-vcard" data-variant={variant} data-off={off}>
      <Thumb
        product={product}
        width={variant === "compact" ? 56 : variant === "horizontal" ? 84 : 64}
      />
      <div className="cm-vcard__body">
        {variant === "horizontal" ? <KindTag kind={product.kind} /> : null}
        {variant === "recommended" ? (
          <span className="cm-vcard__kicker">{product.category?.name}</span>
        ) : null}
        {title}
        {variant === "horizontal" ? (
          <RegionList regions={product.regions} max={3} />
        ) : null}
        {variant === "wishlist" ? (
          <RegionList regions={product.regions} max={2} />
        ) : null}
        <PriceOrNa
          product={product}
          size={variant === "horizontal" ? "md" : "sm"}
        />
      </div>
      {variant === "horizontal" && favorite ? (
        <div className="cm-vcard__aside">
          <FavoriteToggle name={product.name} size="sm" />
        </div>
      ) : null}
      {variant === "wishlist" ? (
        <div className="cm-vcard__aside">
          <IconButton
            label={
              locale === "ar"
                ? `أزل ${product.name} من المفضلة`
                : `Remove ${product.name} from favourites`
            }
            size="sm"
            variant="ghost"
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" />
          </IconButton>
        </div>
      ) : null}
    </article>
  );
}
