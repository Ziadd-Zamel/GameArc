import { ChevronLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";

import { ProductCard } from "@/components/features/catalogue/product-card";
import { Rail } from "@/components/features/catalogue/rail";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import WideCard from "@/components/features/catalogue/wide-card";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/*
 * A titled row of products that scrolls sideways: the next card peeks in on phones, arrows beside the title from md.
 *  - look "cards": the approved ProductCard, five across on wide screens. "wide": the game's wide artwork, three across.
 *  - `band`: a full-width dark band (always the dark look), so a special row stands out from the ones around it.
 *  - `viewAll`: the "View all" link beside the title. Hidden when there are no products.
 */
export default async function ProductRail({
  id,
  title,
  subtitle,
  products,
  locale,
  look = "cards",
  band = false,
  priority = false,
  viewAll,
}: {
  id: string;
  title: string;
  subtitle?: string;
  products: StoreProductCard[];
  locale: string;
  look?: "cards" | "wide";
  band?: boolean;
  /** Loads the first cards' artwork early (a row near the top of the page). */
  priority?: boolean;
  viewAll?: string;
}) {
  const t = await getTranslations("Store");
  if (!products.length) return null;
  const wide = look === "wide";
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "w-full",
        band &&
          "dark bg-raised bg-[radial-gradient(120%_90%_at_50%_0%,rgb(46_111_214/0.2),transparent_60%)] text-fg-strong [--card-ring:var(--bg-raised)]",
      )}
    >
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
            wide
              ? "w-[80%] sm:w-[46%] lg:w-[calc((100%-2*1.25rem)/3)]"
              : "w-[44%] sm:w-[30%] md:w-[23%] lg:w-[calc((100%-4*1.25rem)/5)]"
          }
        >
          {products.map((p, i) =>
            wide ? (
              <WideCard key={p.id} product={p} />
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
