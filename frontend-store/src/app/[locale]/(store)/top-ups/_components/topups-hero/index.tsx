import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { Link } from "@/i18n/navigation";
import GameSearch from "./game-search";
import GamesWall from "./games-wall";

/*
 * The top of /top-ups, on the page's own colour in both themes: the title (one word on a lime slab) and a large search
 * over a moving wall of the store's games, and a few games to open at once (three on phones).
 */
const SHORTCUTS = 5;

export default async function TopupsHero({
  products,
  picks,
}: {
  products: StoreProductCard[];
  /** The dashboard's picks: the shortcuts, filled up with the first games when there are too few */
  picks: StoreProductCard[];
}) {
  // Translation
  const t = await getTranslations("Store.topupsPage");
  const locale = await getLocale();

  // Variables
  const sold = products.filter((p) => p.fromPrice !== null);
  const images = [...new Set(products.map((p) => p.imageUrl).filter((u): u is string => Boolean(u)))];
  const games = [...new Set([...picks.flatMap((pick) => sold.filter((p) => p.id === pick.id)), ...sold])]
    .slice(0, SHORTCUTS)
    .map((p) => toCatalogueProduct(p, locale));

  return (
    <section className="relative isolate z-20 w-full">
      <GamesWall images={images} />
      <div className="container-page flex flex-col items-center pt-[132px] pb-6 text-center md:pt-[104px] lg:pt-[124px] lg:pb-14">
        <h1 className="flex flex-wrap items-center justify-center gap-x-[0.22em] font-heading text-[46px] leading-[1.3] font-extrabold text-fg-strong sm:text-[62px] lg:text-[88px]">
          {t.rich("heading", {
            slab: (words) => (
              <span className="relative isolate inline-block px-[0.2em] text-navy">
                <span
                  aria-hidden
                  className="absolute inset-x-0 inset-y-[0.08em] -z-10 -rotate-2 rounded-[0.22em] bg-[linear-gradient(180deg,#c9f25f,var(--color-lime))] shadow-[0_0.16em_0.4em_-0.14em_rgb(120_170_20/0.75)]"
                />
                {words}
              </span>
            ),
          })}
        </h1>
        <p className="mt-3 mb-6 text-[16px] leading-7 font-semibold text-fg-strong lg:mt-4 lg:mb-8 lg:text-[21px]">
          {t("subtitle")}
        </p>
        <GameSearch names={games.map((g) => g.name)} />
        {games.length ? (
          <ul
            aria-label={t("suggested")}
            className="mt-6 flex max-w-[900px] flex-wrap justify-center gap-2 lg:mt-7 lg:gap-2.5"
          >
            {games.map((g) => (
              <li key={g.id} className="max-sm:nth-[n+4]:hidden">
                <Link
                  href={g.href}
                  className="flex h-11 items-center gap-2 rounded-full bg-surface ps-1.5 pe-4 text-[14px] font-bold whitespace-nowrap text-fg-strong no-underline shadow-[inset_0_0_0_1px_var(--card-edge),0_8px_18px_-12px_rgb(11_31_61/0.5)] outline-none transition-[translate,box-shadow] hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_2px_var(--color-lime),0_10px_20px_-12px_rgb(11_31_61/0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid lg:text-[15px]"
                >
                  {g.art ? (
                    <Image
                      src={g.art.src}
                      alt=""
                      width={32}
                      height={32}
                      className="size-8 rounded-full object-cover"
                    />
                  ) : null}
                  {g.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
