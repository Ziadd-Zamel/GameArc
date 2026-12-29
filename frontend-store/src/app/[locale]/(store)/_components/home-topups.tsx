import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import HomeSectionTop from "./home-section-top";
import HomeTopupsArt from "./home-topups-art";

/** One wave of six; two or three across on small screens */
const SHOWN = 6;

/** The chosen top-ups on a panel painted with their blurred art, every second card hanging lower */
export default function HomeTopups({ products }: { products: StoreProductCard[] }) {
  // Translation
  const t = useTranslations("Store.home.topups");
  const locale = useLocale();

  // Variables
  const games = products.filter((p) => p.fromPrice !== null && p.imageUrl).slice(0, SHOWN);
  if (!games.length) return null;

  return (
    <section
      aria-labelledby="home-topups"
      className="container-page flex w-full flex-col gap-4 py-7 lg:gap-6 lg:py-10"
    >
      <HomeSectionTop id="home-topups" title={t("title")} text={t("subtitle")} href="/top-ups" />
      {/* On phones a full panel has its height from the start, so its art does not move while the cards arrive */}
      <div
        className={cn(
          "relative isolate rounded-[22px] lg:rounded-[28px]",
          games.length === SHOWN && "max-sm:min-h-[calc(187.5vw+155px)]",
        )}
      >
        <HomeTopupsArt images={games.map((p) => p.imageUrl!)} />
        {/* The cards' small grey text is darker here, on pictures, and the price a little bigger */}
        <ul className="[&_.text-fg-muted]:text-fg-strong [&_[data-slot=amount]:not([data-muted])]:text-[20px] xl:[&_[data-slot=amount]:not([data-muted])]:text-[23px] grid grid-cols-2 gap-x-3.5 gap-y-5 px-3.5 pt-4 pb-10 sm:grid-cols-3 sm:px-6 lg:grid-cols-6 lg:gap-x-5 lg:px-8 lg:pt-8 lg:pb-16">
          {games.map((p, i) => (
            <li
              key={p.id}
              className={cn(
                "min-w-0 [--later-h:calc(62.4vw+20px)] max-sm:nth-[n+5]:after-load",
                i % 2 === 1 && "max-sm:translate-y-6 lg:translate-y-8",
              )}
            >
              <ProductCard
                product={toCatalogueProduct(p, locale)}
                sizes="(min-width: 1024px) 180px, (min-width: 640px) 31vw, 46vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
