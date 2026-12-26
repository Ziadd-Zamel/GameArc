import { getLocale, getTranslations } from "next-intl/server";

import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import Stage from "./stage";

/** Cards standing on the stage: the ones past the edges of the screen are what lets it turn without an end */
const MOST = 13;

/* The top of /gift-cards: the page's title over the cards on sale, standing in 3D: the dashboard's picks, then
 * the other cards for a store or platform, then the ones for a game. */
export default async function CardsStage({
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

  // Variables
  const sold = products.filter((p) => p.fromPrice !== null && p.imageUrl);
  const cards = [
    ...new Set([
      ...picks.flatMap((pick) => sold.filter((p) => p.id === pick.id)),
      ...sold.filter((p) => p.category.slug === stores),
      ...sold,
    ]),
  ]
    .slice(0, MOST)
    .map((p) => toCatalogueProduct(p, locale));

  return (
    <Stage cards={cards}>
      <div className="container-page flex flex-col items-center pt-6 text-center lg:pt-7">
        <h1 className="font-heading text-[42px] leading-[1.3] font-extrabold text-fg-strong sm:text-[56px] lg:text-[72px]">
          {t("title")}
        </h1>
        <p className="mt-1 text-[15px] leading-7 font-semibold text-fg-strong lg:text-[20px]">
          {t("subtitle")}
        </p>
      </div>
    </Stage>
  );
}
