"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Amount, discountPct } from "@/components/features/catalogue/price";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";
import HomeSectionTop from "./home-section-top";
import { useTurn } from "./use-turn";

/*
 * The six games of the Gift games banner (getTopGames), one row or two rows of three on small screens: their covers on one block no taller than they need, over the wide
 * banner of one of them. The banner goes to the next game every 5 seconds.
 */
export default function HomeGiftGames({ products }: { products: StoreProductCard[] }) {
  // Translation
  const t = useTranslations("Store.home.giftGames");

  // Variables
  const banners = products.flatMap((g) => g.wideImageUrl ?? []);

  // The banner shown
  const { root, shown, near } = useTurn<HTMLDivElement>(banners.length);

  if (!products.length) return null;

  return (
    <section aria-labelledby="home-gift-games" className="w-full render-later max-sm:after-load">
      <div className="container-page flex flex-col gap-5 py-7 lg:gap-7 lg:py-10">
        <HomeSectionTop id="home-gift-games" title={t("title")} text={t("subtitle")} href="/gift-games" />
        <div
          ref={root}
          className="dark relative isolate overflow-hidden rounded-[22px] bg-navy text-white lg:rounded-[28px]"
        >
          <div aria-hidden className="absolute inset-0 -z-10">
            {banners.map((src, i) =>
              near(i) ? (
                <Image
                  key={src}
                  src={src}
                  alt=""
                  fill
                  // Half the size it fills on phones: it is dark there, under the covers
                  sizes="(min-width: 1024px) 1300px, 125vw"
                  className={cn(
                    "object-cover transition-opacity duration-1000 motion-reduce:transition-none",
                    i === shown ? "opacity-100" : "opacity-0",
                  )}
                />
              ) : null,
            )}
            {/* Dark under the names and prices */}
            <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(5_12_26/0.94),rgb(5_12_26/0.86)_24%,rgb(5_12_26/0.1)_62%)] max-lg:bg-[rgb(5_12_26/0.72)]" />
          </div>
          <ul className="grid grid-cols-3 gap-x-3 gap-y-6 px-3 pt-4 pb-5 sm:gap-x-6 sm:px-6 sm:pt-6 lg:grid-cols-6 lg:gap-x-6 lg:px-8 lg:pt-8 lg:pb-7">
            {products.map((g) => {
              const pct = discountPct(Number(g.fromPrice), Number(g.compareAtPrice));
              return (
                <li key={g.id} className="group/game relative flex min-w-0 flex-col">
                  <Image
                    src={g.imageUrl!}
                    alt=""
                    width={400}
                    height={600}
                    sizes="(min-width: 1024px) 180px, 30vw"
                    className="aspect-[2/3] h-auto w-full rounded-[10px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.25),0_18px_28px_-8px_rgb(0_0_0/0.85)] transition-[translate] duration-300 group-hover/game:-translate-y-2 motion-reduce:transition-none lg:rounded-[14px]"
                  />
                  <h3 className="mt-3 line-clamp-1 text-[13px] font-extrabold lg:mt-4 lg:text-[16px]">
                    <Link
                      href={productPath(g.kind, g.slug)}
                      className="text-inherit no-underline outline-none after:absolute after:inset-0 after:rounded-[12px] focus-visible:after:outline-2 focus-visible:after:outline-focus-ring focus-visible:after:outline-solid"
                    >
                      <bdi>{g.name}</bdi>
                    </Link>
                  </h3>
                  <span className="mt-1.5 flex items-baseline justify-between gap-x-1 whitespace-nowrap lg:mt-1">
                    <Amount
                      value={Number(g.fromPrice)}
                      className="gap-[0.18em] font-heading text-[15px] leading-none font-extrabold min-[380px]:text-[17px] sm:text-[20px] lg:text-[19px] xl:gap-[0.28em] xl:text-[23px]"
                    />
                    {pct ? (
                      <span
                        dir="ltr"
                        className="font-heading text-[13px] leading-none font-extrabold text-lime tabular-nums min-[380px]:text-[14px] sm:text-[18px] lg:text-[16px] xl:text-[20px]"
                      >
                        -{pct}%
                      </span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
