import { getTranslations } from "next-intl/server";

import PageHero from "@/components/features/catalogue/page-hero";
import CardsWall from "./cards-wall";

/** Cards on the wall: the stores' cards first, then the games' */
const ON_WALL = 14;

/* The top of /gift-cards: the shared page banner over columns of the store's own gift cards climbing and falling */
export default async function GiftCardsHero({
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

  // Variables
  const isStore = (p: StoreProductCard) => p.category.slug === stores;
  const images = [...products.filter(isStore), ...products.filter((p) => !isStore(p))]
    .map((p) => p.imageUrl)
    .filter((u): u is string => Boolean(u))
    .slice(0, ON_WALL);

  return (
    <PageHero
      kind="GIFT_CARD"
      texts="giftCardsPage"
      subtitle={t("subtitle")}
      products={products}
      picks={picks}
      wall={<CardsWall images={images} />}
    />
  );
}
