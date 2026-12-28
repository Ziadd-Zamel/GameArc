"use client";

import * as React from "react";
import Image from "next/image";
import { FlameIcon, GiftIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { GameCard, GamePrice, Reflection } from "@/components/features/catalogue/game-card";
import { discountPct } from "@/components/features/catalogue/price";
import { buttonVariants } from "@/components/ui/button";
import { Chip, ChipGroup } from "@/components/ui/chip";
import { Countdown } from "@/components/ui/countdown";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";

/** The big one, and two rows of three beside it */
const SHOWN = 7;
const FILTERS = {
  all: () => true,
  p75: (p: StoreProductCard) => discountPct(Number(p.fromPrice), Number(p.compareAtPrice)) >= 75,
  u200: (p: StoreProductCard) => Number(p.fromPrice) < 200,
  u500: (p: StoreProductCard) => Number(p.fromPrice) < 500,
};
type Filter = keyof typeof FILTERS;

/** The biggest discount of the seven: the game card, large, with the real end of Steam's sale and the button */
function BiggestDeal({ deal }: { deal: StoreProductCard }) {
  // Translation
  const t = useTranslations("Store.giftGamesPage");
  const format = useFormatter();
  const wide = deal.wideImageUrl ?? deal.imageUrl;

  return (
    <article className="dark relative isolate flex flex-col max-sm:loading:[&_img[data-nimg=fill]]:hidden overflow-hidden rounded-[18px] bg-navy text-fg-strong shadow-[0_14px_26px_-18px_rgb(11_31_61/0.7)] lg:col-span-2 lg:row-span-2">
      <span className="relative block aspect-[16/9] sm:aspect-[21/9] lg:aspect-auto lg:min-h-[160px] lg:flex-1">
        {wide ? (
          <Image src={wide} alt="" fill sizes="(min-width: 1024px) 900px, 165vw" className="object-cover" />
        ) : null}
        <span className="absolute start-3 top-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-navy px-3 text-[13px] font-bold text-white">
          <FlameIcon aria-hidden className="size-4 text-lime" />
          {t("deals.biggest")}
        </span>
      </span>
      <div className="relative isolate flex flex-col gap-4 p-4 xl:p-5">
        {wide ? <Reflection src={wide} /> : null}
        <div className="flex gap-4">
          {deal.imageUrl ? (
            <Image
              src={deal.imageUrl}
              alt=""
              width={128}
              height={192}
              sizes="128px"
              className="-mt-16 h-[168px] w-28 flex-none rounded-[12px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_16px_30px_-8px_rgb(0_0_0/0.8)] xl:h-48 xl:w-32"
            />
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
            <h3 className="line-clamp-2 font-heading text-[20px] leading-tight font-extrabold xl:text-[24px]">
              <bdi>{deal.name}</bdi>
            </h3>
            <GamePrice
              product={deal}
              priceClassName="xl:text-[34px]"
              pctClassName="text-[28px] @max-[208px]/price:row-start-1 sm:text-[38px] xl:text-[44px]"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3.5">
          {deal.saleEndsAt ? (
            <div className="flex flex-col gap-1.5">
              <p className="text-[13px] font-semibold text-white/75">{t("deals.ends")}</p>
              <Countdown
                to={deal.saleEndsAt}
                units={{
                  d: t("deals.units.d"),
                  h: t("deals.units.h"),
                  m: t("deals.units.m"),
                  s: t("deals.units.s"),
                }}
                label={t("deals.endsLabel", {
                  date: format.dateTime(new Date(deal.saleEndsAt), { day: "numeric", month: "long" }),
                })}
              />
            </div>
          ) : null}
          <Link
            href={productPath(deal.kind, deal.slug)}
            className={buttonVariants({ size: "lg", className: "flex-[1_0_auto]" })}
          >
            <GiftIcon aria-hidden />
            {t("buy")}
            <span className="sr-only">: {deal.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

/*
 * Popular games with a big discount (`popular`, the best selling first), by how much is off or by price. Where there are
 * fewer than seven, the biggest discounts of all our games fill the places. Phones: the big one, then a row to swipe.
 */
export default function HotDeals({
  popular,
  biggest,
}: {
  popular: StoreProductCard[];
  biggest: StoreProductCard[];
}) {
  // Translation
  const t = useTranslations("Store.giftGamesPage");

  // State
  const [filter, setFilter] = React.useState<Filter>("all");
  const row = React.useRef<HTMLUListElement>(null);

  // Variables
  const known = new Set(popular.map((p) => p.id));
  const deals = [...popular, ...biggest.filter((p) => !known.has(p.id))];
  const pct = (p: StoreProductCard) => discountPct(Number(p.fromPrice), Number(p.compareAtPrice));
  const filters = (Object.keys(FILTERS) as Filter[]).filter((f) => deals.some(FILTERS[f]));
  // The seven by how well they sell; among them the popular ones first, the biggest discount leading
  const [first, ...rest] = deals
    .filter(FILTERS[filter])
    .slice(0, SHOWN)
    .sort((a, b) => Number(known.has(b.id)) - Number(known.has(a.id)) || pct(b) - pct(a));
  if (!first) return null;

  return (
    <section
      aria-labelledby="deals"
      className="container-page flex w-full flex-col gap-4 py-8 lg:gap-6 lg:py-12"
    >
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading id="deals" title={t("deals.title")} subtitle={t("deals.text")} />
        <ChipGroup label={t("deals.filter")} scroll className="max-lg:-mx-gutter max-lg:px-gutter">
          {filters.map((f) => (
            <Chip
              key={f}
              pressed={f === filter}
              onPressedChange={() => {
                setFilter(f);
                row.current?.scrollTo({ left: 0 });
              }}
            >
              {t(`deals.${f}`)}
            </Chip>
          ))}
        </ChipGroup>
      </div>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-5 lg:gap-5">
        <BiggestDeal deal={first} />
        {rest.length ? (
          <ul
            ref={row}
            aria-labelledby="deals"
            className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto overscroll-x-contain px-gutter py-1 [scrollbar-width:none] sm:-mx-gutter-sm sm:scroll-px-gutter-sm sm:gap-4 sm:px-gutter-sm lg:contents [&::-webkit-scrollbar]:hidden"
          >
            {rest.map((p) => (
              <li key={p.id} className="w-[46%] flex-none snap-start max-sm:after-load sm:w-[30%] lg:w-auto">
                <GameCard product={p} sizes="(min-width: 1024px) 230px, (min-width: 640px) 30vw, 46vw" />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
