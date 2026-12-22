import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CategoryCard } from "@/components/features/catalogue/category-card";
import { toCatalogueCategory } from "@/components/features/catalogue/to-catalogue-category";
import type { Locale } from "@/i18n/routing";
import { getStoreCategories } from "@/lib/api/category.api";
import { errorMessage } from "@/lib/errors/messages";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import TitleBand from "@/components/features/layout/title-band";

/*
 * /categories: every category that has products (GET /store/categories), as the approved CategoryCard
 * ("framed": the 4:5 artwork whole in a light tile, the name and product count under it, and an arrow that turns lime
 * on hover; home uses the open "editorial" look) in a grid that grows from
 * two columns on phones to five on wide screens.
 *  - Structured data: a CollectionPage listing the categories, and its breadcrumbs.
 *  - No categories yet, or the API failing, shows the kit's empty / connection state (and is not indexed).
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  // The locale for this render (lets the API client read it without the request, so the page can be cached)
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.categories" });
  const result = await getStoreCategories();
  const any = result.ok && result.data.some((c) => c.productCount > 0);
  return getCatalogueMetadata({
    locale,
    path: "categories",
    title: t("metaTitle"),
    description: t("metaDescription"),
    index: any,
  });
}

export default async function CategoriesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Translation
  const t = await getTranslations("Store.categories");
  const tf = await getTranslations("Store.footer");

  // Page data: categories that have products
  const [data, error] = await catchError(() => getStoreCategories());
  const categories = (data ?? []).filter((c) => c.productCount > 0).map(toCatalogueCategory);

  // Structured data
  const url = absoluteUrl(locale, "categories");
  const schema = categories.length
    ? buildCollectionPageJsonLd({
        locale,
        url,
        name: t("title"),
        description: t("metaDescription"),
        items: categories.map((c) => ({
          name: c.name,
          url: absoluteUrl(locale, `categories/${c.slug}`),
          image: c.art?.src,
        })),
        breadcrumbs: [
          { name: tf("home"), url: absoluteUrl(locale) },
          { name: t("title"), url },
        ],
      })
    : null;

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {schema ? <JsonLd data={schema} /> : null}

      <TitleBand crumbs={[]} title={t("title")}>
        <p className="max-w-[40rem] text-[15px] leading-7 text-fg-muted">
          {t("subtitle")}
          {categories.length ? (
            <span className="text-fg-strong"> · {t("count", { n: categories.length })}</span>
          ) : null}
        </p>
      </TitleBand>

      <div className="container-page py-8 lg:py-12">
        {error ? (
          <CatalogueState
            illustration="connection"
            title={t("errorTitle")}
            description={errorMessage(error, locale as Locale)}
          />
        ) : !categories.length ? (
          <CatalogueState illustration="products" title={t("emptyTitle")} description={t("emptyText")} />
        ) : (
          <ul
            aria-label={t("title")}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5"
          >
            {categories.map((category, i) => (
              <li key={category.slug}>
                <CategoryCard
                  variant="framed"
                  category={category}
                  showCount
                  sizes="(min-width: 1280px) 230px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                  priority={i < 4}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
