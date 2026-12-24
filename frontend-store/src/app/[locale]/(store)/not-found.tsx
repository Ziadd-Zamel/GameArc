import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getStoreHome } from "@/lib/api/home.api";
import catchError from "@/lib/utils/catch-error";

/*
 * Any address the store does not have (a wrong link, a product that was removed), inside the store's own header,
 * menu and footer. The 404 title is set here; Next marks 404 answers noindex by itself.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return { title: { absolute: t("notFoundTitle") } };
}

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  const locale = await getLocale();
  // The home page's popular products, so a wrong link still leads somewhere (left out if they can't be read)
  const [home] = await catchError(() => getStoreHome());
  const popular = (home?.popular ?? []).filter((p) => p.fromPrice !== null).slice(0, 5);
  return (
    <div className="container-page flex flex-1 flex-col justify-center gap-8 py-8 lg:py-12">
      <CatalogueState
        illustration="search"
        titleAs="h1"
        title={t("title")}
        description={t("description")}
        action={
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link href="/shop" className={buttonVariants({ size: "lg" })}>
              {t("shop")}
            </Link>
            <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>
              {t("home")}
            </Link>
          </div>
        }
      />
      {popular.length ? (
        <section aria-labelledby="popular-h" className="flex flex-col gap-4">
          <h2 id="popular-h" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
            {t("popular")}
          </h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5 lg:gap-x-5">
            {popular.map((p) => (
              <li key={p.id} className="min-w-0 max-lg:nth-5:hidden sm:max-lg:nth-4:hidden">
                <ProductCard
                  product={toCatalogueProduct(p, locale)}
                  sizes="(min-width: 1024px) 230px, (min-width: 640px) 31vw, 46vw"
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
