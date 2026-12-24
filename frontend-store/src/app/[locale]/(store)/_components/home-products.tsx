import { ChevronLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { ProductCard } from "@/components/features/catalogue/product-card";
import { Rail } from "@/components/features/catalogue/rail";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/*
 * A home row of products (the approved ProductCard) that scrolls sideways: about two and a half cards in view on
 * phones (the next one peeking in), five on wide screens, with arrows beside the title when the row overflows.
 * `viewAll` is the "View all" link beside the title (the store page, filtered). Hidden when there are no products.
 */
export default async function HomeProducts({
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
  return (
    <section
      aria-labelledby={id}
      className="container-page flex flex-col gap-4 py-7 sm:gap-5 sm:py-9 lg:py-11"
    >
      <Rail
        label={title}
        heading={{
          id,
          title,
          subtitle: subtitle ? <span className="max-sm:hidden">{subtitle}</span> : undefined,
          action: viewAll ? (
            <Link href={viewAll} className={buttonVariants({ variant: "link" })}>
              {t("viewAll")}
              <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
            </Link>
          ) : undefined,
        }}
        itemClassName="w-[44%] sm:w-[30%] md:w-[23%] lg:w-[calc((100%-4*1.25rem)/5)]"
      >
        {products.map((p, i) => (
          <ProductCard
            key={p.id}
            product={toCatalogueProduct(p, locale)}
            sizes="(min-width: 1024px) 230px, (min-width: 768px) 23vw, (min-width: 640px) 30vw, 44vw"
            priority={priority && i < 3}
          />
        ))}
      </Rail>
    </section>
  );
}
