"use client";

import * as React from "react";
import { SparklesIcon, StarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { KindBadge } from "@/components/features/catalogue/kind-badge";
import { ArtPending, ProductArt, type ArtRatio } from "@/components/features/catalogue/product-art";
import { Amount, discountPct } from "@/components/features/catalogue/price";
import { AREA, RegionMark } from "@/components/features/catalogue/region";
import type { CatalogueProduct } from "@/components/features/types";
import { Link } from "@/i18n/navigation";

/*
 * ProductCard (from the old commerce kit, as approved): the one catalogue card for gift cards and game top-ups.
 *
 * The finished artwork floats whole in a 4:5 tile tinted by a blurred copy of itself (ProductArt); under it the name,
 * then one line, always the card's last (so prices line up across a row): "from", the EGP price, and at its end the
 * flags of the countries it is sold for, each tucked a little under the one before. No flags when it is sold by area
 * only (global, Middle East). No favourite: the store has no wishlist. The kind (gift card, direct top-up, login
 * top-up) is a white pill with its own coloured disc; it and at most one promo mark sit on the tile's top band. One
 * link per card (the whole card), states that never change the card's size, artwork never cropped.
 * Container steps use max-width semantics (≤ N px), as approved.
 */
type CardForce = "hover" | "pressed" | "focus";
/** Overrides what fromPrice implies: "out" = temporarily out of stock; "unavailable" = not sold now. */
type Availability = "out" | "unavailable";

type ProductCardProps = {
  product: CatalogueProduct;
  /** Real display width of the artwork, for image loading. */
  sizes: string;
  /** Review pages only: shows a state without interaction. */
  force?: CardForce;
  availability?: Availability;
  priority?: boolean | "high";
};

const productRatio = (p: Pick<CatalogueProduct, "kind">): ArtRatio =>
  p.kind === "GIFT_CARD" ? "5/7" : "3/4";

const BADGE =
  "absolute z-[2] inline-flex h-[22px] items-center gap-1 rounded-full text-[12px] leading-none font-extrabold whitespace-nowrap shadow-[0_2px_6px_rgb(4_12_32/0.25)] [&>svg]:size-3 [&>svg]:stroke-[2.4]";

function ProductCard({ product, sizes, force, availability, priority }: ProductCardProps) {
  const t = useTranslations("Store");
  const gift = product.kind === "GIFT_CARD";
  const off = availability ?? (product.fromPrice === null ? "unavailable" : undefined);
  const pct = !off && product.fromPrice !== null ? discountPct(product.fromPrice, product.compareAtPrice) : 0;

  // Flags only when it can be bought and there are countries, countries first. A price in thousands takes the room of one flag
  const regions = product.regions;
  const countries = regions.filter((r) => !AREA.test(r.code));
  const room = (product.fromPrice ?? 0) < 1000 ? 4 : 3;
  const flags =
    !off && countries.length
      ? [...countries, ...regions.filter((r) => AREA.test(r.code))].slice(0, room)
      : [];

  // One mark at most: availability, then a real discount, then a hand-picked promo.
  const kind = off ? null : pct ? "sale" : (product.promo ?? null);
  const badge = kind ? (
    <span
      className={cn(
        BADGE,
        "top-[5px] left-1.5 px-2",
        gift
          ? "@max-[190.5px]/card:top-1 @max-[190.5px]/card:h-5 @max-[190.5px]/card:px-[7px] @max-[190.5px]/card:text-[12px] @max-[150.5px]/card:top-[3px] @max-[150.5px]/card:left-1 @max-[150.5px]/card:h-[18px] @max-[150.5px]/card:px-1.5 @max-[150.5px]/card:[&>svg]:size-2.5"
          : "top-1.5 @max-[190.5px]/card:top-1 @max-[190.5px]/card:left-1 @max-[190.5px]/card:h-5 @max-[190.5px]/card:px-[7px] @max-[190.5px]/card:text-[12px] @max-[150.5px]/card:top-[3px] @max-[150.5px]/card:left-[3px] @max-[150.5px]/card:h-[18px] @max-[150.5px]/card:px-1.5",
        "@max-[120.5px]/card:h-4 @max-[120.5px]/card:gap-0.5 @max-[120.5px]/card:px-[5px] @max-[120.5px]/card:text-[12px] @max-[120.5px]/card:[&>svg]:size-[9px]",
        kind === "new" ? "bg-royal text-white" : "bg-lime text-navy",
      )}
    >
      {kind === "sale" ? null : kind === "bestseller" ? (
        <StarIcon aria-hidden />
      ) : (
        <SparklesIcon aria-hidden />
      )}
      {kind === "sale" ? t("off", { pct }) : t(`promo.${kind}`)}
    </span>
  ) : null;

  return (
    <article
      data-force={force}
      data-off={off}
      className="group/art group/card @container/card relative flex h-full min-w-0 flex-col text-fg-strong [-webkit-tap-highlight-color:transparent]"
    >
      <div
        className={cn(
          "relative isolate block overflow-hidden rounded-[16px] shadow-[0_0_0_1px_rgb(11_31_61/0.06)] transition-transform duration-200 ease-out dark:shadow-[0_0_0_1px_rgb(255_255_255/0.06)]",
          "group-has-[a:focus-visible]/card:shadow-[0_0_0_3px_var(--bg-page),0_0_0_5px_var(--focus-ring)] group-data-[force=focus]/card:shadow-[0_0_0_3px_var(--bg-page),0_0_0_5px_var(--focus-ring)]",
          "group-active/card:scale-[0.97] group-active/card:duration-[90ms] group-data-[force=pressed]/card:scale-[0.97] group-data-[force=pressed]/card:duration-[90ms]",
          off && "saturate-[0.25] brightness-95",
        )}
      >
        {badge}
        {/* What the product is: the disc alone on small tiles that also carry a promo badge */}
        <KindBadge
          kind={product.kind}
          login={product.login}
          className={cn(
            "pointer-events-none absolute top-1.5 right-1.5 z-[2] @max-[190.5px]/card:h-[18px] @max-[190.5px]/card:gap-[3px] @max-[190.5px]/card:ps-0.5 @max-[190.5px]/card:pe-1.5",
            badge && "@max-[190.5px]/card:pe-0.5",
          )}
          labelClassName={cn(badge && "@max-[190.5px]/card:sr-only")}
        />
        {product.art ? (
          <ProductArt
            art={product.art}
            look={gift ? "gift" : "topup"}
            sizes={sizes}
            priority={priority}
            force={force === "hover" ? "hover" : undefined}
          />
        ) : (
          <ArtPending ratio={productRatio(product)} name={product.name} />
        )}
      </div>
      {/* Not positioned: the name link's cover (after:inset-0) spans the whole card, artwork included */}
      <div className="flex min-w-0 flex-1 flex-col px-0.5 pt-2.5">
        <div className="flex items-start">
          <h3 className="line-clamp-2 min-w-0 flex-1 text-[15px] leading-[1.35] font-extrabold [overflow-wrap:anywhere] transition-colors duration-150 group-hover/card:text-royal group-data-[force=hover]/card:text-royal dark:group-hover/card:text-accent-text">
            <Link
              href={product.href}
              dir="auto"
              className="text-inherit no-underline outline-none after:absolute after:inset-0 after:z-[3] after:content-['']"
            >
              {product.name}
            </Link>
          </h3>
        </div>
        <div className="mt-auto flex items-center justify-between gap-1.5 pt-1.5 whitespace-nowrap @max-[210px]/card:gap-1">
          {off ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-[14px] leading-[1.35] font-bold whitespace-normal text-fg-muted before:size-[7px] before:flex-none before:rounded-full before:content-['']",
                off === "out" ? "before:bg-[#e08a1e]" : "before:bg-[#9aa5b5]",
              )}
            >
              {off === "out" ? t("outOfStock") : t("unavailable")}
            </span>
          ) : (
            <span className="flex items-baseline gap-1.5 @max-[210px]/card:gap-1">
              <span className="text-[13px] font-semibold text-fg-muted @max-[210px]/card:text-[12px]">
                {t("from")}
              </span>
              <Amount
                value={product.fromPrice!}
                size="lg"
                className="font-heading text-[21px] font-extrabold tracking-[-0.01em] @max-[210px]/card:text-[18px] @max-[180px]/card:text-[17px] @max-[162px]/card:text-[16px]"
              />
              {/* The old price where there is room; the badge on the picture always says the discount */}
              {pct && !flags.length ? (
                <s className="decoration-fg-muted @max-[210px]/card:hidden">
                  <span className="sr-only">{t("was")} </span>
                  <Amount value={product.compareAtPrice!} size="xs" muted />
                </s>
              ) : null}
            </span>
          )}
          {flags.length ? (
            <span className="flex flex-none items-center">
              {flags.map((r, i) => (
                <RegionMark
                  key={r.code}
                  code={r.code}
                  className={cn(
                    "relative h-[16.5px] w-[22px] rounded-[3px] shadow-[0_0_0_1px_var(--card-ring,var(--bg-page))] not-first:-ms-[3px] @max-[210px]/card:h-[13.5px] @max-[210px]/card:w-[18px] @max-[210px]/card:not-first:-ms-[2.5px] @max-[162px]/card:h-3 @max-[162px]/card:w-4",
                    ["z-[4]", "z-[3]", "z-[2]", "z-[1]"][i],
                    // Small cards: one flag fewer, very small ones two fewer
                    i === room - 1 && "@max-[210px]/card:hidden",
                    i === room - 2 && "@max-[150.5px]/card:hidden",
                  )}
                />
              ))}
              <span className="sr-only">
                {regions.length > 1 ? t("regions", { n: regions.length }) : regions[0].name}
              </span>
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------ loading ------------------------------------------------ */

const SHIMMER =
  "block animate-shimmer bg-[linear-gradient(90deg,var(--bg-skeleton)_0%,var(--bg-skeleton-shine)_50%,var(--bg-skeleton)_100%)] bg-size-[200%_100%] motion-reduce:animate-none";

/** Skeleton with the card's footprint: the tile, the name and the price rows. */
function ProductCardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col">
      <span className={cn(SHIMMER, "aspect-[4/5] w-full rounded-[16px]")} />
      <div className="flex flex-col gap-2.5 px-0.5 pt-3">
        <span className={cn(SHIMMER, "h-[13px] w-[70%] rounded-[6px]")} />
        <span className={cn(SHIMMER, "h-[15px] w-[46%] rounded-[6px]")} />
      </div>
    </div>
  );
}

export { ProductCard, ProductCardSkeleton, productRatio };
export type { Availability, CardForce, ProductCardProps };
