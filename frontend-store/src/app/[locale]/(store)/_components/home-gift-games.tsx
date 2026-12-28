"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeftIcon, GiftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { GamePrice, Reflection } from "@/components/features/catalogue/game-card";
import { Amount, discountPct } from "@/components/features/catalogue/price";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";

const SHOWN = 5;
const TURN = 5000;

/*
 * One Steam game large, and the list that changes it beside it (on phones a line of covers under it).
 *  - It moves on by itself every 5 seconds. It waits while the mouse or the keyboard is on it, off screen and hidden;
 *    never moves under reduced motion.
 *  - A tap in the list shows the game large; the large one opens its page.
 */
export default function HomeGiftGames({ products }: { products: StoreProductCard[] }) {
  // Translation
  const t = useTranslations("Store");

  // State
  const root = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  // Variables
  const games = products.filter((p) => p.fromPrice !== null && p.wideImageUrl && p.imageUrl).slice(0, SHOWN);
  const count = games.length;

  // Effects
  React.useEffect(() => {
    if (count < 2 || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const box = root.current?.getBoundingClientRect();
      if (!document.hidden && box && box.bottom > 200 && box.top < innerHeight - 200)
        setActive((i) => (i + 1) % count);
    }, TURN);
    return () => clearInterval(id);
    // A tap starts the five seconds again
  }, [active, count, paused]);

  if (!count) return null;

  return (
    <section aria-labelledby="home-gift-games" className="w-full">
      <div className="container-page flex flex-col gap-4 py-7 sm:gap-5 sm:py-9 lg:gap-6 lg:py-12">
        <SectionHeading
          id="home-gift-games"
          title={t("home.giftGames.title")}
          subtitle={<span className="max-sm:hidden">{t("home.giftGames.subtitle")}</span>}
          action={
            <Link href="/gift-games" className={buttonVariants({ variant: "link" })}>
              {t("viewAll")}
              <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
            </Link>
          }
        />
        <div
          ref={root}
          className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-5"
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {/* Every game in the same place, only the chosen one showing: the page never jumps */}
          <ul className="dark grid overflow-hidden rounded-[18px] bg-navy text-fg-strong shadow-[0_14px_26px_-18px_rgb(11_31_61/0.7)]">
            {games.map((g, i) => (
              <li
                key={g.id}
                className={cn(
                  "relative isolate flex min-w-0 flex-col transition-[opacity,visibility] duration-500 [grid-area:1/1] motion-reduce:transition-none",
                  i === active ? "visible opacity-100" : "invisible opacity-0",
                )}
              >
                <span className="relative block aspect-[2/1] lg:aspect-auto lg:min-h-[300px] lg:flex-1">
                  <Image
                    src={g.wideImageUrl!}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 1240px, 155vw"
                    className="object-cover"
                  />
                </span>
                <div className="relative isolate flex flex-wrap items-end gap-x-4 gap-y-3.5 p-4 lg:flex-nowrap lg:gap-x-5 lg:p-5">
                  <Reflection src={g.wideImageUrl!} />
                  <Image
                    src={g.imageUrl!}
                    alt=""
                    width={128}
                    height={192}
                    className="-mt-14 h-[126px] w-[84px] flex-none rounded-[12px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_16px_30px_-8px_rgb(0_0_0/0.8)] lg:-mt-20 lg:h-48 lg:w-32"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-2 lg:max-w-[340px] lg:gap-3">
                    <h3 className="line-clamp-2 font-heading text-[20px] leading-tight font-extrabold lg:text-[28px]">
                      <bdi>{g.name}</bdi>
                    </h3>
                    <GamePrice
                      product={g}
                      priceClassName="xl:text-[34px]"
                      pctClassName="text-[28px] @max-[208px]/price:row-start-1 xl:text-[42px]"
                    />
                  </div>
                  <Link
                    href={productPath(g.kind, g.slug)}
                    className={buttonVariants({
                      size: "lg",
                      className: "max-lg:w-full lg:ms-auto lg:px-6 xl:px-8",
                    })}
                  >
                    <GiftIcon aria-hidden />
                    {t("giftGamesPage.buy")}
                    <span className="sr-only">: {g.name}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          <ul className="grid grid-cols-5 gap-2 sm:gap-3 lg:grid-cols-1 lg:grid-rows-5">
            {games.map((g, i) => {
              const pct = discountPct(Number(g.fromPrice), Number(g.compareAtPrice));
              return (
                <li key={g.id} className="min-w-0">
                  <button
                    type="button"
                    aria-label={g.name}
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    className={cn(
                      "flex size-full cursor-pointer items-center gap-3 rounded-[12px] text-start outline-none transition-[box-shadow,background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid lg:rounded-[16px] lg:bg-surface lg:p-2.5 lg:pe-4",
                      i === active
                        ? "shadow-[0_0_0_2px_var(--bg-page),0_0_0_4px_var(--color-lime)] lg:shadow-[inset_0_0_0_2px_var(--color-lime)]"
                        : "lg:shadow-[inset_0_0_0_1px_var(--card-edge)] lg:hover:bg-sunken",
                    )}
                  >
                    <Image
                      src={g.imageUrl!}
                      alt=""
                      width={96}
                      height={144}
                      sizes="(min-width: 1024px) 56px, 18vw"
                      className="aspect-[2/3] h-auto w-full rounded-[12px] object-cover lg:w-14 lg:flex-none lg:rounded-[9px]"
                    />
                    <span className="hidden min-w-0 flex-1 flex-col gap-1 lg:flex">
                      <span className="line-clamp-1 text-[15px] font-extrabold text-fg-strong">
                        <bdi>{g.name}</bdi>
                      </span>
                      <Amount value={Number(g.fromPrice)} size="lg" className="font-heading font-extrabold" />
                    </span>
                    {pct ? (
                      <span
                        dir="ltr"
                        className="hidden h-7 flex-none items-center rounded-full bg-lime px-2.5 text-[14px] font-extrabold text-navy tabular-nums lg:flex"
                      >
                        -{pct}%
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
