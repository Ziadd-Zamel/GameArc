import { getTranslations } from "next-intl/server";

import PageHero from "@/components/features/catalogue/page-hero";
import GamesWall from "./games-wall";

/* The top of /top-ups: the shared page banner over rows of the store's games sliding sideways */
export default async function TopupsHero({
  products,
  picks,
}: {
  products: StoreProductCard[];
  picks: StoreProductCard[];
}) {
  // Translation
  const t = await getTranslations("Store.topupsPage");

  // Variables
  const images = [...new Set(products.map((p) => p.imageUrl).filter((u): u is string => Boolean(u)))];

  return (
    <PageHero
      kind="TOPUP"
      texts="topupsPage"
      subtitle={t("subtitle")}
      products={products}
      picks={picks}
      wall={<GamesWall images={images} />}
    />
  );
}
