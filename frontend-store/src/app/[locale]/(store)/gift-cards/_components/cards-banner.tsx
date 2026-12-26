import Image from "next/image";
import { BanknoteIcon, HeadsetIcon, KeyRoundIcon, WalletIcon } from "lucide-react";
import { cn } from "cn";
import { getLocale, getTranslations } from "next-intl/server";

import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/** How high each card stands (from sm, in one row), and its place in the row: the first card in the middle */
const PLACES = [
  "sm:order-3 sm:-translate-y-[22%]",
  "sm:order-2 sm:translate-y-[10%]",
  "sm:order-4 sm:translate-y-[10%]",
  "sm:order-1 sm:-translate-y-[14%]",
  "sm:order-5 sm:-translate-y-[14%]",
];

const FACTS = [
  { key: "egp", Icon: BanknoteIcon },
  { key: "wallets", Icon: WalletIcon },
  { key: "code", Icon: KeyRoundIcon },
  { key: "support", Icon: HeadsetIcon },
] as const;

/*
 * The top of /gift-cards: a lime banner as wide as the page's content, the title and a button on one side, the five
 * biggest cards on the other (the first ones picked in the dashboard, then the other cards for a store or platform),
 * over a strip of four facts. A card opens its own page.
 */
export default async function CardsBanner({
  products,
  picks,
  stores,
}: {
  products: StoreProductCard[];
  picks: StoreProductCard[];
  /** The category of the cards for a store or platform */
  stores: string;
}) {
  // Translation
  const t = await getTranslations("Store.giftCardsPage");
  const locale = await getLocale();

  // Page data
  const sold = products.filter((p) => p.fromPrice !== null && p.imageUrl);
  const cards = [
    ...new Set([
      ...picks.flatMap((pick) => sold.filter((p) => p.id === pick.id)),
      ...sold.filter((p) => p.category.slug === stores),
      ...sold,
    ]),
  ]
    .slice(0, PLACES.length)
    .map((p) => toCatalogueProduct(p, locale));

  return (
    <section className="container-page pt-4 lg:pt-6">
      <div className="relative isolate overflow-hidden rounded-[24px] bg-lime px-4 pt-7 pb-16 text-navy sm:px-8 sm:pb-22 lg:grid lg:h-[404px] lg:grid-cols-[296px_1fr] lg:items-center lg:gap-6 lg:rounded-[32px] lg:py-0 lg:ps-11 lg:pe-7 lg:pb-11">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
          <h1 className="font-heading text-[42px] leading-[1.2] font-extrabold sm:text-[54px] lg:text-[66px] lg:leading-[1.14]">
            {t("title")}
          </h1>
          <p className="mt-1.5 max-w-[340px] text-[15px] leading-[1.7] font-medium text-balance sm:max-w-none lg:mt-3 lg:text-[17px] lg:text-wrap">
            {t("subtitle")}
          </p>
          <a href="#all" className={buttonVariants({ variant: "navy", size: "lg", className: "mt-4 px-9" })}>
            {t("browse")}
          </a>
        </div>

        <ul
          aria-label={t("title")}
          className="mt-6 flex flex-wrap justify-center gap-2.5 sm:mt-14 sm:flex-nowrap lg:mt-0"
        >
          {cards.map((c, i) => (
            <li key={c.id} className={cn("w-[29%] sm:w-1/5", PLACES[i])}>
              <Link
                href={c.href}
                className="relative block aspect-[5/7] overflow-hidden rounded-[12px] bg-navy shadow-[0_16px_26px_-12px_rgb(11_31_61/0.6)] outline-none transition-transform duration-300 hover:-translate-y-2 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy focus-visible:outline-solid motion-reduce:transition-none lg:rounded-[16px]"
              >
                <Image
                  src={c.art!.src}
                  alt={c.name}
                  fill
                  priority
                  sizes="(min-width: 640px) 170px, 110px"
                  className="object-cover"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <ul className="relative mx-3 -mt-11 grid grid-cols-2 gap-x-3 gap-y-4 rounded-[20px] bg-surface px-4 py-4 shadow-[0_0_0_1px_var(--card-edge),0_14px_30px_-18px_rgb(11_31_61/0.45)] lg:mx-8 lg:grid-cols-4 lg:gap-0 lg:px-0 lg:py-5">
        {FACTS.map(({ key, Icon }) => (
          <li
            key={key}
            className="flex items-center gap-2.5 lg:justify-center lg:gap-3 lg:border-s lg:border-line-subtle lg:px-4 lg:first:border-s-0"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-subtle text-lime-text lg:size-11">
              <Icon aria-hidden className="size-[18px] lg:size-[22px]" />
            </span>
            <span className="text-[13px] leading-[1.45] font-bold text-fg-strong lg:text-[15px]">
              {t(`facts.${key}`)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
