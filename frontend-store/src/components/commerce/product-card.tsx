"use client";

import {
  ArrowUpRight,
  ChevronRight,
  Gift,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { PromoBadge } from "@/components/ds/badge";
import { Link } from "@/i18n/navigation";
import { ArtFrame, ArtPending, FavoriteToggle, type ArtRatio } from "./art";
import { useCommerce } from "./i18n";
import { KindTag, RegionList } from "./meta";
import {
  Amount,
  DiscountTag,
  FaceValue,
  Price,
  PriceUnavailable,
  discountPct,
} from "./price";
import { ProductArt } from "./product-art";
import type { CatalogueProduct } from "./types";

/**
 * ProductCard: the one catalogue card for gift cards and game top-ups, in every approved appearance.
 *
 * Default variant, "floating" (approved 2026-12-14, DESIGN_SYSTEM §9.3–9.4): the finished artwork floats whole in a
 * 4:5 tile tinted by a blurred copy of itself (ProductArt); the name, a small favourite and the EGP starting price sit
 * directly on the page underneath. The type badge (gift card / direct top-up) and at most one promo mark sit on the
 * tile's top band, never on the artwork. Styles: cards.css (gift), topup-card.css (top-up), product-art.css.
 *
 * Other variants (the phase 2 compositions, kept as alternatives; styles in commerce.css, `.cm-pcard`):
 * - gift cards: "footer" (art over an information footer), "inset" (art in a quiet frame, face value first),
 *   "minimal" (the art is the card, name and price under it)
 * - top-ups:    "clean" (the art is the card), "cta" (a visible top-up button), "panel" (a fused navy panel)
 * - any kind:   "featured" (large art beside a description and an action), "mini" (small art and name, for
 *   "recently viewed")
 *
 * A gift variant on a top-up (or the reverse) falls back to "floating". Every variant: one link per card, the
 * favourite outside it, states that never change the card's size, artwork never cropped or covered.
 *
 * Usage:
 *   <ProductCard product={p} sizes="(min-width: 1024px) 200px, 45vw" />
 *   <ProductCard product={p} variant="featured" description={p.lead} cta="اشحن الآن" sizes="40vw" />
 */

export type CardForce = "hover" | "pressed" | "focus";
/** Overrides what fromPrice implies: "out" = temporarily out of stock; "unavailable" = not sold now. */
export type Availability = "out" | "unavailable";

export const GIFT_CARD_VARIANTS = [
  "floating",
  "footer",
  "inset",
  "minimal",
] as const;
export const TOPUP_CARD_VARIANTS = [
  "floating",
  "clean",
  "cta",
  "panel",
] as const;
export type ProductCardVariant =
  | (typeof GIFT_CARD_VARIANTS)[number]
  | (typeof TOPUP_CARD_VARIANTS)[number]
  | "featured"
  | "mini";
export const DEFAULT_PRODUCT_CARD_VARIANT: ProductCardVariant = "floating";

export type ProductCardProps = {
  product: CatalogueProduct;
  variant?: ProductCardVariant;
  /** Real display width of the artwork, for image loading. */
  sizes: string;
  /** floating: the favourite's starting state (it is always shown). Other variants: shown only when set. */
  favorite?: boolean | "pressed";
  /** Review pages only: shows a state without interaction. */
  force?: CardForce;
  availability?: Availability;
  priority?: boolean;
  /** Review pages only: marks stand-in artwork. */
  showTemporary?: boolean;
  headingLevel?: "h3" | "h4";
  /** featured only. */
  description?: string;
  /** featured only: the action's label. */
  cta?: string;
};

export const productRatio = (p: Pick<CatalogueProduct, "kind">): ArtRatio =>
  p.kind === "GIFT_CARD" ? "5/7" : "3/4";

export function ProductCard({
  variant = DEFAULT_PRODUCT_CARD_VARIANT,
  ...p
}: ProductCardProps) {
  const gift = p.product.kind === "GIFT_CARD";
  switch (variant) {
    case "footer":
    case "inset":
    case "minimal":
      return gift ? (
        <GiftComposition {...p} composition={variant} />
      ) : (
        <Floating {...p} />
      );
    case "clean":
    case "cta":
    case "panel":
      return gift ? (
        <Floating {...p} />
      ) : (
        <TopupComposition {...p} composition={variant} />
      );
    case "featured":
      return <Featured {...p} />;
    case "mini":
      return <Mini {...p} />;
    default:
      return <Floating {...p} />;
  }
}

type P = Omit<ProductCardProps, "variant">;

/* ============================================ floating (approved default) ============================================ */

function Floating({
  product,
  sizes,
  favorite,
  force,
  availability,
  priority,
}: P) {
  const { t, locale } = useCommerce();
  const gift = product.kind === "GIFT_CARD";
  const off =
    availability ?? (product.fromPrice === null ? "unavailable" : undefined);
  const pct =
    !off && product.fromPrice !== null
      ? discountPct(product.fromPrice, product.compareAtPrice)
      : 0;
  const startsFrom = locale === "ar" ? "يبدأ من" : "From";
  const root = gift ? "gc" : "tc";
  const badgeClass = gift ? "gc__badge" : "gc__badge tc__badge";

  // One mark at most: availability, then a real discount, then a hand-picked promo.
  const badge = off ? null : pct ? (
    <span className={badgeClass} data-kind="sale">
      {locale === "ar" ? `خصم ${pct}%` : `${pct}% off`}
    </span>
  ) : product.promo ? (
    <span className={badgeClass} data-kind={product.promo}>
      {product.promo === "bestseller" ? (
        <Star aria-hidden="true" />
      ) : (
        <Sparkles aria-hidden="true" />
      )}
      {t.promo[product.promo]}
    </span>
  ) : null;

  return (
    <article className={`${root} pa-group`} data-force={force} data-off={off}>
      <div className={`${root}__media`}>
        {badge}
        {/* What the product is, always shown: the icon alone on small tiles that also carry a promo badge. */}
        <span className="gc__type" data-type={gift ? "gift" : "topup"}>
          {gift ? <Gift aria-hidden="true" /> : <Zap aria-hidden="true" />}
          <span className="gc__type-text">
            {gift
              ? locale === "ar"
                ? "بطاقة هدايا"
                : "Gift card"
              : locale === "ar"
                ? "شحن مباشر"
                : "Direct top-up"}
          </span>
        </span>
        {product.art ? (
          <ProductArt
            src={product.art.src}
            alt={product.art.alt}
            width={product.art.width}
            height={product.art.height}
            sizes={sizes}
            priority={priority}
            force={force === "hover" ? "hover" : undefined}
          />
        ) : (
          <ArtPending ratio={productRatio(product)} name={product.name} />
        )}
      </div>
      <div className="gc__body">
        <div className="gc__head">
          <h3 className="gc__title">
            <Link href={product.href} className="gc__link" dir="auto">
              {product.name}
            </Link>
          </h3>
          <FavoriteToggle
            name={product.name}
            defaultPressed={!!favorite}
            size="sm"
          />
        </div>
        <div className="gc__foot">
          {off ? (
            <span className="gc__off">
              {off === "out" ? t.outOfStock : t.unavailable}
            </span>
          ) : (
            <span className="gc__price">
              <span className="gc__from">{startsFrom}</span>
              <span className="gc__now">
                <Amount value={product.fromPrice!} size="lg" />
                {pct ? (
                  <s className="gc__was">
                    <span className="ds-sr">{t.was} </span>
                    <Amount value={product.compareAtPrice!} size="xs" muted />
                  </s>
                ) : null}
              </span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

/* ============================================ Shared parts of the .cm-pcard variants ============================================ */

function Art({
  product,
  ratio,
  sizes,
  priority,
  showTemporary,
  className,
}: {
  product: CatalogueProduct;
  ratio: ArtRatio;
  sizes: string;
  priority?: boolean;
  showTemporary?: boolean;
  className?: string;
}) {
  return product.art ? (
    <ArtFrame
      art={product.art}
      ratio={ratio}
      sizes={sizes}
      priority={priority}
      showTemporary={showTemporary}
      className={className}
    />
  ) : (
    <ArtPending ratio={ratio} name={product.name} className={className} />
  );
}

/** Title as the card's single link, stretched over the whole card. */
function TitleLink({
  product,
  level: H = "h3",
  lines = 2,
  children,
}: {
  product: CatalogueProduct;
  level?: "h3" | "h4";
  lines?: 1 | 2;
  children?: ReactNode;
}) {
  return (
    <H className="cm-pcard__title" data-lines={lines}>
      <Link href={product.href} className="cm-link" dir="auto">
        {product.name}
      </Link>
      {children}
    </H>
  );
}

function PriceLine({
  product,
  availability,
  size = "md",
  discount,
}: {
  product: CatalogueProduct;
  availability?: Availability;
  size?: "sm" | "md" | "lg";
  discount?: boolean;
}) {
  const { t } = useCommerce();
  if (availability === "out") return <PriceUnavailable label={t.outOfStock} />;
  if (availability === "unavailable" || product.fromPrice === null)
    return <PriceUnavailable />;
  const exact = product.packageCount === 1;
  return (
    <Price
      amount={product.fromPrice}
      was={product.compareAtPrice}
      from={!exact}
      size={size}
      discount={discount ? "percent" : undefined}
    />
  );
}

/** One promotional mark at most: a real discount wins over a hand-picked promo. */
function Promo({
  product,
  availability,
}: {
  product: CatalogueProduct;
  availability?: Availability;
}) {
  const { t } = useCommerce();
  if (availability || product.fromPrice === null) return null;
  if (product.compareAtPrice && product.compareAtPrice > product.fromPrice)
    return (
      <DiscountTag price={product.fromPrice} was={product.compareAtPrice} />
    );
  if (product.promo) {
    return (
      <PromoBadge kind={product.promo} size="sm">
        {t.promo[product.promo]}
      </PromoBadge>
    );
  }
  return null;
}

/** The single promo mark, as a tab straddling the edge between artwork and information. */
function Flag({
  product,
  availability,
}: {
  product: CatalogueProduct;
  availability?: Availability;
}) {
  return (
    <span className="cm-pcard__flag">
      <Promo product={product} availability={availability} />
    </span>
  );
}

function Fav({
  product,
  favorite,
  variant,
}: {
  product: CatalogueProduct;
  favorite?: boolean | "pressed";
  variant?: "plain" | "on-art";
}) {
  if (!favorite) return null;
  return (
    <FavoriteToggle
      name={product.name}
      defaultPressed={favorite === "pressed"}
      variant={variant}
      size="sm"
    />
  );
}

function shellProps(family: string, comp: string, p: P) {
  const off = p.availability || p.product.fromPrice === null;
  return {
    className: "cm-pcard",
    "data-family": family,
    "data-comp": comp,
    "data-force": p.force,
    "data-off": off ? "" : undefined,
  };
}

/* ============================================ Gift card variants (5:7) ============================================ */

/**
 * A gift card product is a family (its denominations are packages), so these show the face value range and a
 * starting price, and lead to the product page: no add-to-cart, the customer still picks a region and a value.
 */
function GiftComposition({
  composition,
  ...p
}: P & { composition: "footer" | "inset" | "minimal" }) {
  const { product } = p;
  const face = product.faceValue ? (
    <FaceValue
      value={product.faceValue.min}
      max={product.faceValue.max}
      currency={product.faceValue.currency}
      size="sm"
    />
  ) : null;

  if (composition === "inset") {
    // Inset: artwork held inside a quiet frame; face value leads the meta, a round "go" cue closes the row.
    return (
      <article {...shellProps("gift", "inset", p)}>
        <Art
          product={product}
          ratio="5/7"
          sizes={p.sizes}
          priority={p.priority}
          showTemporary={p.showTemporary}
          className="cm-pcard__art"
        />
        <div className="cm-pcard__body">
          <Flag product={product} availability={p.availability} />
          <div className="cm-pcard__meta-top">
            {face}
            <RegionList regions={product.regions} max={2} />
          </div>
          <TitleLink product={product} level={p.headingLevel} />
          <div className="cm-pcard__foot">
            <PriceLine product={product} availability={p.availability} />
            {p.favorite ? (
              <Fav product={product} favorite={p.favorite} />
            ) : (
              <span className="cm-pcard__go" aria-hidden="true">
                <ArrowUpRight className="ds-dir" />
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  if (composition === "minimal") {
    // Minimal: the card is the artwork itself, as a physical card; name and price sit underneath, no container.
    return (
      <article {...shellProps("gift", "minimal", p)}>
        <Art
          product={product}
          ratio="5/7"
          sizes={p.sizes}
          priority={p.priority}
          showTemporary={p.showTemporary}
          className="cm-pcard__art"
        />
        <div className="cm-pcard__body">
          <TitleLink product={product} level={p.headingLevel} lines={1} />
          <div className="cm-pcard__foot">
            <PriceLine
              product={product}
              availability={p.availability}
              size="lg"
            />
            <Fav product={product} favorite={p.favorite} />
          </div>
          <div className="cm-pcard__meta-bottom">
            {face}
            <Promo product={product} availability={p.availability} />
          </div>
        </div>
      </article>
    );
  }

  // Footer: full-width artwork on top of a clean information footer.
  return (
    <article {...shellProps("gift", "footer", p)}>
      <Art
        product={product}
        ratio="5/7"
        sizes={p.sizes}
        priority={p.priority}
        showTemporary={p.showTemporary}
        className="cm-pcard__art"
      />
      <div className="cm-pcard__body">
        <Flag product={product} availability={p.availability} />
        <TitleLink product={product} level={p.headingLevel} />
        <div className="cm-pcard__meta-row">
          <RegionList regions={product.regions} max={2} />
          {face}
        </div>
        <div className="cm-pcard__foot">
          <PriceLine product={product} availability={p.availability} discount />
          <Fav product={product} favorite={p.favorite} />
        </div>
      </div>
    </article>
  );
}

/* ============================================ Top-up variants (3:4) ============================================ */

/** One card per game, leading to the game's page where the package is chosen. Never one card per currency package. */
function TopupComposition({
  composition,
  ...p
}: P & { composition: "clean" | "cta" | "panel" }) {
  const { t } = useCommerce();
  const { product } = p;
  const unit = product.unitLabel ? (
    <span className="cm-pcard__unit">
      <Zap aria-hidden="true" />
      <bdi>{product.unitLabel}</bdi>
    </span>
  ) : null;

  if (composition === "cta") {
    // Clear action: inset artwork in a card with a visible full-width top-up action (the card's one link).
    const off = p.availability || product.fromPrice === null;
    return (
      <article {...shellProps("topup", "cta", p)}>
        <Art
          product={product}
          ratio="3/4"
          sizes={p.sizes}
          priority={p.priority}
          showTemporary={p.showTemporary}
          className="cm-pcard__art"
        />
        <div className="cm-pcard__body">
          <div className="cm-pcard__titlerow">
            <h3 className="cm-pcard__title" data-lines={2} dir="auto">
              {product.name}
            </h3>
            <Fav product={product} favorite={p.favorite} />
          </div>
          <div className="cm-pcard__foot">
            <PriceLine
              product={product}
              availability={p.availability}
              size="sm"
            />
            {unit}
          </div>
          <Link
            href={product.href}
            className="cm-link cm-pcard__cta ds-btn"
            data-variant={off ? "outline" : "secondary"}
            data-size="sm"
            aria-label={`${off ? t.view : t.topUp}: ${product.name}`}
          >
            <span className="ds-btn__label">{off ? t.view : t.topUp}</span>
          </Link>
        </div>
      </article>
    );
  }

  if (composition === "panel") {
    // Fused panel: artwork joined to a deep navy information panel, one solid object.
    return (
      <article {...shellProps("topup", "panel", p)}>
        <Art
          product={product}
          ratio="3/4"
          sizes={p.sizes}
          priority={p.priority}
          showTemporary={p.showTemporary}
          className="cm-pcard__art"
        />
        <div className="cm-pcard__body">
          <Flag product={product} availability={p.availability} />
          <TitleLink product={product} level={p.headingLevel} lines={1} />
          <div className="cm-pcard__foot">
            <PriceLine
              product={product}
              availability={p.availability}
              size="sm"
            />
            <Fav product={product} favorite={p.favorite} />
          </div>
        </div>
      </article>
    );
  }

  // Clean: the artwork is the card; title and starting price underneath; the whole card is the link.
  return (
    <article {...shellProps("topup", "clean", p)}>
      <Art
        product={product}
        ratio="3/4"
        sizes={p.sizes}
        priority={p.priority}
        showTemporary={p.showTemporary}
        className="cm-pcard__art"
      />
      <div className="cm-pcard__body">
        <TitleLink product={product} level={p.headingLevel} lines={1} />
        <div className="cm-pcard__foot">
          <PriceLine
            product={product}
            availability={p.availability}
            size="sm"
          />
          <Fav product={product} favorite={p.favorite} />
        </div>
        <div className="cm-pcard__meta-bottom">
          {unit}
          <Promo product={product} availability={p.availability} />
        </div>
      </div>
    </article>
  );
}

/* ============================================ featured and mini ============================================ */

export function PriceOrNa({
  product,
  size = "sm",
}: {
  product: CatalogueProduct;
  size?: "sm" | "md" | "lg";
}) {
  return product.fromPrice === null ? (
    <PriceUnavailable />
  ) : (
    <Price
      amount={product.fromPrice}
      was={product.compareAtPrice}
      from={product.packageCount !== 1}
      size={size}
    />
  );
}

/** Featured product: large artwork beside a short description and the primary action. */
function Featured({ product, description, cta, sizes }: P) {
  const ratio = productRatio(product);
  return (
    <article className="cm-feat">
      <div className="cm-feat__art">
        {product.art ? (
          <ArtFrame art={product.art} ratio={ratio} sizes={sizes} />
        ) : (
          <ArtPending ratio={ratio} name={product.name} />
        )}
      </div>
      <div className="cm-feat__body">
        <KindTag kind={product.kind} size="md" />
        <h3 className="cm-feat__title" dir="auto">
          {product.name}
        </h3>
        {description ? <p className="cm-feat__desc">{description}</p> : null}
        <RegionList
          regions={product.regions}
          max={4}
          size="md"
          codeOnly={false}
        />
        <div className="cm-feat__foot">
          <PriceOrNa product={product} size="lg" />
          {cta ? (
            <Link
              href={product.href}
              className="ds-btn"
              data-variant="primary"
              data-size="lg"
            >
              <span className="ds-btn__label">{cta}</span>
              <ChevronRight className="ds-dir" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/** Recently viewed: artwork and name only, small, for a quiet rail. */
function Mini({ product, sizes }: P) {
  const ratio = productRatio(product);
  return (
    <Link href={product.href} className="cm-recent">
      <span className="cm-recent__art">
        {product.art ? (
          <ArtFrame art={product.art} ratio={ratio} sizes={sizes} />
        ) : (
          <ArtPending ratio={ratio} name={product.name} />
        )}
      </span>
      <span className="cm-recent__name" dir="auto">
        {product.name}
      </span>
    </Link>
  );
}

/* ============================================ Loading ============================================ */

/** Skeleton with the exact footprint of a .cm-pcard variant (same ratio, title and price rows). */
export function ProductCardSkeleton({
  ratio,
  variant = "footer",
}: {
  ratio: "5/7" | "3/4";
  variant?: ProductCardVariant;
}) {
  return (
    <div
      className="cm-pcard cm-pcard--skeleton"
      data-comp={variant}
      aria-hidden="true"
    >
      <span className="cm-art cm-skel" data-ratio={ratio} />
      <div className="cm-pcard__body">
        <span className="cm-skel cm-skel--line" style={{ width: "78%" }} />
        <span className="cm-skel cm-skel--line" style={{ width: "46%" }} />
      </div>
    </div>
  );
}
