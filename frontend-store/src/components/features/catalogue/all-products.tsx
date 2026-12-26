import { useLocale, useTranslations } from "next-intl";

import CataloguePagination from "@/components/features/catalogue/catalogue-pagination";
import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";

/** Products on one page of the list */
export const ALL_PRODUCTS_LIMIT = 15;

/*
 * Every product of one kind, a page at a time. Each page is a real link (?page=) that comes back to the list's own
 * title, not to the top of the page.
 */
export default function AllProducts({
  path,
  list,
  title,
}: {
  path: string;
  list: StoreProductsPage;
  title: string;
}) {
  // Translation
  const t = useTranslations("Store");
  const locale = useLocale();

  return (
    <section
      id="all"
      aria-labelledby="all-title"
      className="container-page flex w-full scroll-mt-20 flex-col gap-5 py-8 lg:scroll-mt-32 lg:gap-6 lg:py-12"
    >
      <div className="flex items-baseline justify-between gap-3 sm:justify-start">
        <h2 id="all-title" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
          {title}
        </h2>
        {list.meta.total ? (
          <p className="text-[14px] font-semibold text-fg-muted">{t("products", { n: list.meta.total })}</p>
        ) : null}
      </div>
      {list.data.length ? (
        <ul
          aria-labelledby="all-title"
          className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5 lg:gap-x-5 lg:gap-y-8"
        >
          {list.data.map((p) => (
            <li key={p.id}>
              <ProductCard
                product={toCatalogueProduct(p, locale)}
                sizes="(min-width: 1024px) 220px, (min-width: 640px) 31vw, 46vw"
              />
            </li>
          ))}
        </ul>
      ) : (
        <CatalogueState
          illustration="products"
          title={t("shop.emptyTitle")}
          description={t("shop.emptyText")}
        />
      )}
      <CataloguePagination
        path={path}
        hash="all"
        page={list.meta.page}
        totalPages={list.meta.totalPages}
        kind={null}
      />
    </section>
  );
}
