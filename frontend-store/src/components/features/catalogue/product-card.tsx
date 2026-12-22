"use client";

import * as React from "react";
import {
  ChevronLeftIcon,
  GiftIcon,
  KeyRoundIcon,
  TicketIcon,
  SparklesIcon,
  StarIcon,
  ZapIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { ArtPending, ProductArt, type ArtRatio } from "@/components/features/catalogue/product-art";
import { Amount, discountPct } from "@/components/features/catalogue/price";
import { FlagStack, RegionMark } from "@/components/features/catalogue/region";
import type { CatalogueProduct } from "@/components/features/types";
import { Link } from "@/i18n/navigation";

/*
 * ProductCard (from the old commerce kit, as approved): the one catalogue card for gift cards and game top-ups.
 *
 * The finished artwork floats whole in a 4:5 tile tinted by a blurred copy of itself (ProductArt); the name, one quiet
 * line saying where it works (Global, one country's flag and name, or "n regions") and how it arrives (on the player
 * ID / a digital code), and the EGP starting price sit on the page underneath, the price always on the card's last line (so prices line up across a
 * row) with a round arrow at its end that turns lime on hover. No favourite: the store has no wishlist. The type badge (gift card / direct top-up) and at
 * most one promo mark sit on the tile's top band, never on the artwork. One link per card (the whole card), states
 * that never change the card's size, artwork never cropped or covered.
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
  priority?: boolean;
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

  // Where it works and how it arrives
  const regions = product.regions;
  const worldwide = regions.some((r) => /^(GLB|GLOBAL|WW)$/i.test(r.code));
  const regionText = !regions.length
    ? null
    : worldwide
      ? t("global")
      : regions.length === 1
        ? regions[0].name
        : t("regions", { n: regions.length });
  // Real flags (or the area's own mark) instead of plain icons; several regions show up to three flags.
  const regionIcon =
    worldwide || regions.length === 1 ? (
      <span className="block h-3 w-4 flex-none overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.14)]">
        <RegionMark
          code={worldwide ? "GLB" : regions[0].code}
          className="block h-3! w-4! max-w-none rounded-none"
        />
      </span>
    ) : (
      <FlagStack regions={regions} />
    );
  const delivery = gift ? "code" : product.login ? "login" : "playerId";
  const DeliveryIcon = gift ? TicketIcon : product.login ? KeyRoundIcon : ZapIcon;

  // One mark at most: availability, then a real discount, then a hand-picked promo.
  const kind = off ? null : pct ? "sale" : (product.promo ?? null);
  const badge = kind ? (
    <span
      className={cn(
        BADGE,
        "top-[5px] left-1.5 px-2",
        gift
          ? "@max-[190.5px]/card:top-1 @max-[190.5px]/card:h-5 @max-[190.5px]/card:px-[7px] @max-[190.5px]/card:text-[11px] @max-[150.5px]/card:top-[3px] @max-[150.5px]/card:left-1 @max-[150.5px]/card:h-[18px] @max-[150.5px]/card:px-1.5 @max-[150.5px]/card:[&>svg]:size-2.5"
          : "top-1.5 @max-[190.5px]/card:top-1 @max-[190.5px]/card:left-1 @max-[190.5px]/card:h-5 @max-[190.5px]/card:px-[7px] @max-[190.5px]/card:text-[11px] @max-[150.5px]/card:top-[3px] @max-[150.5px]/card:left-[3px] @max-[150.5px]/card:h-[18px] @max-[150.5px]/card:px-1.5",
        "@max-[120.5px]/card:h-4 @max-[120.5px]/card:gap-0.5 @max-[120.5px]/card:px-[5px] @max-[120.5px]/card:text-[9.5px] @max-[120.5px]/card:[&>svg]:size-[9px]",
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
        {/* What the product is, always shown: the icon alone on small tiles that also carry a promo badge. */}
        <span
          className={cn(
            BADGE,
            "pointer-events-none right-1.5 min-w-[22px] justify-center ps-[7px] pe-2 text-[11px] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18),0_2px_6px_rgb(4_12_32/0.25)] backdrop-blur-[8px] backdrop-saturate-[1.4]",
            gift
              ? "top-[5px] bg-[rgb(11_27_58/0.68)] @max-[190.5px]/card:right-[5px] @max-[150.5px]/card:right-1 @max-[150.5px]/card:[&>svg]:size-[11px]"
              : product.login
                ? "top-1.5 bg-navy/90 [&>svg]:text-lime @max-[190.5px]/card:right-1 @max-[150.5px]/card:right-[3px]"
                : "top-1.5 bg-[rgb(46_111_214/0.88)] @max-[190.5px]/card:right-1 @max-[150.5px]/card:right-[3px]",
            "@max-[190.5px]/card:top-1 @max-[190.5px]/card:h-5 @max-[190.5px]/card:min-w-5 @max-[190.5px]/card:ps-1.5 @max-[190.5px]/card:pe-[7px] @max-[190.5px]/card:text-[10.5px]",
            badge && "@max-[190.5px]/card:px-0",
            "@max-[150.5px]/card:top-[3px] @max-[150.5px]/card:h-[18px] @max-[150.5px]/card:min-w-[18px] @max-[150.5px]/card:px-0",
            "@max-[120.5px]/card:h-4 @max-[120.5px]/card:min-w-4 @max-[120.5px]/card:[&>svg]:size-[9px]",
          )}
        >
          {gift ? (
            <GiftIcon aria-hidden className="flex-none" />
          ) : product.login ? (
            <KeyRoundIcon aria-hidden className="flex-none" />
          ) : (
            <ZapIcon aria-hidden className="flex-none" />
          )}
          <span
            className={cn(
              "@max-[150.5px]/card:absolute @max-[150.5px]/card:size-px @max-[150.5px]/card:overflow-hidden @max-[150.5px]/card:[clip-path:inset(50%)]",
              badge &&
                "@max-[190.5px]/card:absolute @max-[190.5px]/card:size-px @max-[190.5px]/card:overflow-hidden @max-[190.5px]/card:[clip-path:inset(50%)]",
            )}
          >
            {gift ? t("gift") : product.login ? t("loginShort") : t("topup")}
          </span>
        </span>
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
      <div className="flex min-w-0 flex-1 flex-col gap-1 px-0.5 pt-2.5">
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
        <p className="flex h-6 min-w-0 flex-wrap items-center gap-x-1.5 overflow-hidden">
          {regionText ? (
            <span
              className={
                "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-hover px-2.5 text-[11.5px] leading-none font-bold whitespace-nowrap text-fg-body dark:bg-white/7"
              }
            >
              {regionIcon}
              <span className="truncate">{regionText}</span>
            </span>
          ) : null}
          {/* Narrow cards keep the region only (the tile's badge already says the type), so nothing is cut */}
          <span
            className={cn(
              "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-hover px-2.5 text-[11.5px] leading-none font-bold whitespace-nowrap text-fg-body dark:bg-white/7",
              "flex-none @max-[200.5px]/card:hidden",
            )}
          >
            <DeliveryIcon aria-hidden className="size-3 flex-none stroke-[2.4] text-accent-text" />
            {t(`cardDelivery.${delivery}`)}
          </span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
          {off ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-[14px] font-bold text-fg-muted before:size-[7px] before:rounded-full before:content-['']",
                off === "out" ? "before:bg-[#e08a1e]" : "before:bg-[#9aa5b5]",
              )}
            >
              {off === "out" ? t("outOfStock") : t("unavailable")}
            </span>
          ) : (
            <span className="flex min-w-0 items-baseline gap-x-1.5 whitespace-nowrap">
              <span className="text-[13px] leading-[1.3] font-semibold text-fg-muted">{t("from")}</span>
              <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <Amount
                  value={product.fromPrice!}
                  size="lg"
                  className="font-heading text-[21px] font-extrabold tracking-[-0.01em] @max-[150.5px]/card:text-[18px]"
                />
                {pct ? (
                  <s className="decoration-fg-muted">
                    <span className="sr-only">{t("was")} </span>
                    <Amount value={product.compareAtPrice!} size="xs" muted />
                  </s>
                ) : null}
              </span>
            </span>
          )}
          {/* The way in: decoration only (the whole card is the link); left out on narrow cards so the price keeps one line */}
          <span
            aria-hidden
            className="inline-grid size-[30px] flex-none place-items-center rounded-full bg-hover text-fg-strong transition-colors duration-150 group-hover/card:bg-lime group-hover/card:text-navy group-data-[force=hover]/card:bg-lime group-data-[force=hover]/card:text-navy @max-[190.5px]/card:hidden"
          >
            <ChevronLeftIcon className="size-4 ltr:rotate-180" />
          </span>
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
