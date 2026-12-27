import { ChevronLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { GAME_CARD_SIZES, GameCard } from "@/components/features/catalogue/game-card";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { Rail } from "@/components/features/catalogue/rail";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/*
 * A titled row of products that scrolls sideways: the next card peeks in on phones, arrows beside the title from md.
 *  - The approved ProductCard five across on wide screens; a row of Steam games has the wider GameCard, four across.
 *  - `viewAll`: the "View all" link beside the title. Hidden when there are no products.
 */
export default async function ProductRail({
  id,
  title,
  subtitle,
  products,
  locale,
  priority = false,
  viewAll,
}: {
  id: string;
  title: string;
  subtitle?: string;
  products: StoreProductCard[];
  locale: string;
  /** Loads the first cards' artwork early (a row near the top of the page). */
  priority?: boolean;
  viewAll?: string;
}) {
  const t = await getTranslations("Store");
  if (!products.length) return null;
  const games = products.every((p) => p.kind === "STEAM_GAME");
  return (
    <section aria-labelledby={id} className="w-full">
      <div className="container-page flex flex-col gap-4 py-7 sm:gap-5 sm:py-9 lg:py-11">
        <Rail
          label={title}
          heading={{
            id,
            title,
            // On phones the link needs the room beside the title
            subtitle: subtitle && viewAll ? <span className="max-sm:hidden">{subtitle}</span> : subtitle,
            action: viewAll ? (
              <Link href={viewAll} className={buttonVariants({ variant: "link" })}>
                {t("viewAll")}
                <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
              </Link>
            ) : undefined,
          }}
          itemClassName={
            games
              ? "w-[80%] sm:w-[44%] lg:w-[calc((100%-2*1.25rem)/3)] xl:w-[calc((100%-3*1.25rem)/4)]"
              : "w-[44%] sm:w-[30%] md:w-[23%] lg:w-[calc((100%-4*1.25rem)/5)]"
          }
        >
          {products.map((p, i) =>
            games ? (
              <GameCard key={p.id} product={p} sizes={GAME_CARD_SIZES} priority={priority && i < 3} />
            ) : (
              <ProductCard
                key={p.id}
                product={toCatalogueProduct(p, locale)}
                sizes="(min-width: 1024px) 230px, (min-width: 768px) 23vw, (min-width: 640px) 30vw, 44vw"
                priority={priority && i < 3}
              />
            ),
          )}
        </Rail>
      </div>
    </section>
  );
}
