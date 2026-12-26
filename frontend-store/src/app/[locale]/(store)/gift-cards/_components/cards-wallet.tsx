import Image from "next/image";
import { cn } from "cn";
import { getLocale, getTranslations } from "next-intl/server";

import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/** How many cards the wallet holds */
export const WALLET_CARDS = 5;

/**
 * How each card sits in the wallet. Phones: the first three in front, the other two higher behind them. From sm: one
 * row, the first card in the middle.
 */
const PLACES = [
  "max-sm:z-10 max-sm:-mt-[66%] sm:order-3 sm:z-10",
  "max-sm:z-10 max-sm:-mt-[72%] sm:order-2 sm:mt-[5%] sm:-rotate-2",
  "max-sm:z-10 max-sm:-mt-[72%] sm:order-4 sm:mt-[4%] sm:rotate-2",
  "max-sm:order-first max-sm:col-start-2 max-sm:rotate-2 sm:order-1 sm:mt-[1.5%] sm:rotate-2",
  "max-sm:order-first max-sm:-rotate-2 sm:order-5 sm:mt-[2%] sm:-rotate-2",
];

/*
 * The top of /gift-cards: a lime wallet with the biggest cards tucked in it, the page's title on its front. A card
 * slides up when pointed at or focused, and opens its own page.
 */
export default async function CardsWallet({ products }: { products: StoreProductCard[] }) {
  // Translation
  const t = await getTranslations("Store.giftCardsPage");
  const locale = await getLocale();

  const cards = products.slice(0, WALLET_CARDS).map((p) => toCatalogueProduct(p, locale));

  return (
    <section className="container-page pt-6 lg:pt-9">
      <div className="relative isolate">
        {/* The wallet's back, behind the cards */}
        <div
          aria-hidden
          className="absolute inset-x-1.5 bottom-6 -z-10 h-[214px] rounded-[26px] bg-[#8fbb22] sm:h-[218px] lg:inset-x-3 lg:h-[262px] lg:rounded-[40px]"
        />

        <ul
          aria-label={t("title")}
          className="grid grid-cols-6 items-start gap-x-1.5 px-3 sm:flex sm:justify-center sm:gap-x-0 sm:px-[3%]"
        >
          {cards.map((c, i) => (
            <li
              key={c.id}
              className={cn("relative col-span-2 sm:-mx-[0.6%] sm:w-[21%] sm:shrink-0", PLACES[i])}
            >
              <Link
                href={c.href}
                className="relative block aspect-[5/7] overflow-hidden rounded-[10px] bg-navy shadow-[0_-2px_18px_-4px_rgb(11_31_61/0.5)] outline-none dark:ring-1 dark:ring-white/20 transition-transform duration-300 ease-out hover:-translate-y-[9%] focus-visible:-translate-y-[9%] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid motion-reduce:transition-none lg:rounded-[18px]"
              >
                <Image
                  src={c.art!.src}
                  alt={c.name}
                  fill
                  priority
                  sizes="(min-width: 1280px) 240px, (min-width: 640px) 21vw, 32vw"
                  className="object-cover"
                />
              </Link>
            </li>
          ))}
        </ul>

        {/* The wallet's front: a thumb notch in its top edge, a line of stitches along the others */}
        <div className="relative z-20 -mt-[13%] drop-shadow-[0_-6px_10px_rgb(11_31_61/0.28)] sm:-mt-[11%]">
          <div className="relative flex flex-col items-center gap-3 rounded-[26px] bg-lime [mask-image:radial-gradient(ellipse_72px_20px_at_50%_0,transparent_97%,#000)] px-5 pt-9 pb-8 text-center text-navy sm:[mask-image:radial-gradient(ellipse_130px_34px_at_50%_0,transparent_98%,#000)] sm:flex-row sm:justify-between sm:px-9 sm:pt-11 sm:pb-9 sm:text-start lg:rounded-[40px] lg:px-14 lg:pt-13 lg:pb-12">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-2.5 top-6 bottom-2.5 rounded-b-[18px] border-2 border-t-0 border-dashed border-navy/20 lg:inset-x-4 lg:bottom-4 lg:rounded-b-[28px]"
            />
            <div>
              <h1 className="font-heading text-[42px] leading-[1.2] font-extrabold sm:text-[46px] lg:text-[72px] lg:leading-[1.15]">
                {t("title")}
              </h1>
              <p className="mt-0.5 text-[16px] leading-7 font-semibold lg:mt-1.5 lg:text-[21px] lg:leading-8">
                {t("subtitle")}
              </p>
            </div>
            <a
              href="#all"
              className={buttonVariants({
                variant: "navy",
                size: "lg",
                className: "relative px-9 lg:h-14 lg:px-11 lg:text-[18px]",
              })}
            >
              {t("browse")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
