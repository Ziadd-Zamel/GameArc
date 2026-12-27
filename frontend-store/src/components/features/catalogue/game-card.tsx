"use client";

import Image from "next/image";
import { GiftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Amount, OldPrice, PriceUnavailable, discountPct } from "@/components/features/catalogue/price";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";

/*
 * The Steam game card, the same one wherever games are listed: the game's wide artwork, its tall cover standing over
 * the edge, and under them the artwork's own reflection, blurred and dark, with the name and the price. So each card
 * has its game's colours, the same in light and dark. All text keeps the cover's edge. A narrow card (two across on
 * phones) leaves the button out: the whole card opens the game either way.
 */

/** The artwork's lower edge mirrored, so the panel starts in the colours the picture ends in */
export function Reflection({ src }: { src: string }) {
  return (
    <span aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-navy">
      {/* No sizes: two addresses (1x, 2x) instead of seventeen, on every card */}
      <Image
        src={src}
        alt=""
        width={128}
        height={128}
        className="absolute inset-0 size-full scale-[1.15] -scale-y-[1.15] object-cover object-bottom blur-[8px] saturate-150"
      />
      <span className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(7_16_34/0.62),rgb(7_16_34/0.86))]" />
    </span>
  );
}

/**
 * The price under the one before Steam's sale, on the text's edge; what the sale takes off ("-75%", the lime of the
 * page's banner) on the other edge, on the price's line, or on the old price's where both don't fit (`pctClassName`).
 */
export function GamePrice({
  product,
  priceClassName,
  pctClassName,
}: {
  product: StoreProductCard;
  priceClassName?: string;
  pctClassName?: string;
}) {
  const t = useTranslations("Store");
  if (product.fromPrice === null) return <PriceUnavailable label={t("outOfStock")} />;
  const price = Number(product.fromPrice);
  const was = Number(product.compareAtPrice);
  const pct = discountPct(price, was);
  // Full price: the one price fills the height of the two, so nothing is missing and nothing else moves
  if (!pct)
    return (
      <span className="flex h-12 items-center">
        <Amount
          value={price}
          size="xl"
          className="text-[25px] leading-none font-extrabold @[250px]/game:text-[32px]"
        />
      </span>
    );
  return (
    <span className="@container/price block">
      <span className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2 gap-y-1.5">
        <OldPrice
          value={was}
          className="justify-self-start text-white/70 [&_[data-slot=amount]]:text-inherit"
        />
        <span className="col-start-1 leading-none">
          <span className="sr-only">{t("now")} </span>
          <Amount value={price} size="xl" className={cn("leading-none font-extrabold", priceClassName)} />
        </span>
        {/* Read out with the prices instead */}
        <span
          aria-hidden
          dir="ltr"
          className={cn(
            "col-start-2 row-start-2 font-heading leading-none font-extrabold text-lime tabular-nums",
            pctClassName,
          )}
        >
          -{pct}%
        </span>
      </span>
    </span>
  );
}

/** For cards in a row or grid of four, one and a bit on phones */
export const GAME_CARD_SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 320px, (min-width: 640px) 44vw, 80vw";

export function GameCard({
  product,
  sizes,
  priority = false,
}: {
  product: StoreProductCard;
  /** The card's width on the page */
  sizes: string;
  priority?: boolean;
}) {
  const t = useTranslations("Store.giftGamesPage");
  const wide = product.wideImageUrl ?? product.imageUrl;
  return (
    <article className="dark group/game @container/game relative isolate flex h-full flex-col overflow-hidden rounded-[18px] bg-navy text-fg-strong shadow-[0_14px_26px_-18px_rgb(11_31_61/0.7)] transition-[translate] duration-(--duration-base) ease-out focus-within:has-[a:focus-visible]:outline-2 focus-within:has-[a:focus-visible]:outline-offset-3 focus-within:has-[a:focus-visible]:outline-focus-ring focus-within:has-[a:focus-visible]:outline-solid hover:-translate-y-1 motion-reduce:transition-none">
      <span className="relative block aspect-[16/9] @[210px]/game:aspect-[2/1]">
        {wide ? (
          <Image src={wide} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
        ) : null}
      </span>
      {/* The panel's two layers share one cell: the link must cover the card, so nothing around it is positioned */}
      <span className="grid flex-1">
        <span className="relative isolate [grid-area:1/1]">{wide ? <Reflection src={wide} /> : null}</span>
        <span className="z-[1] flex min-w-0 flex-col px-3 pb-3 [grid-area:1/1] @[250px]/game:px-4 @[250px]/game:pb-4">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt=""
              width={96}
              height={144}
              className="-mt-[72px] h-[84px] w-14 rounded-[8px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_16px_30px_-8px_rgb(0_0_0/0.8)] @[210px]/game:-mt-[84px] @[210px]/game:h-24 @[210px]/game:w-16 @[250px]/game:-mt-[94px] @[250px]/game:h-[108px] @[250px]/game:w-[72px] @[250px]/game:rounded-[10px]"
            />
          ) : null}
          <h3 className="mt-2.5 mb-2 line-clamp-2 text-[15px] leading-snug font-bold @[250px]/game:font-heading @[250px]/game:text-[18px]">
            <Link
              href={productPath(product.kind, product.slug)}
              className="text-inherit no-underline outline-none after:absolute after:inset-0"
            >
              <bdi>{product.name}</bdi>
            </Link>
          </h3>
          <span className="mt-auto">
            <GamePrice
              product={product}
              priceClassName="@max-[249.98px]/game:text-[21px]"
              pctClassName="text-[19px] @max-[156px]/price:row-start-1 @[250px]/game:text-[26px]"
            />
          </span>
          <span
            aria-hidden
            className={buttonVariants({ className: "mt-3.5 w-full @max-[249.98px]/game:hidden" })}
          >
            <GiftIcon />
            {t("buy")}
          </span>
        </span>
      </span>
    </article>
  );
}
