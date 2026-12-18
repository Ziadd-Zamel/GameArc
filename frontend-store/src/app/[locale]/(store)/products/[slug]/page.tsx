import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import TitleBand from "@/components/features/layout/title-band";
import type { Locale } from "@/i18n/routing";
import { getStoreProduct } from "@/lib/api/product.api";
import { getPublicSettings } from "@/lib/api/settings.api";
import { errorMessage } from "@/lib/errors/messages";
import { getCatalogueMetadata, shortText } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildBreadcrumbJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { isRedirect } from "@/lib/utils/is-redirect";

import ProductView from "./_components/product-view";
import { toProductView } from "./_components/to-product-view";

/*
 * /products/:slug: one product (GET /store/products/:slug) with its packages, priced for Egypt, and similar products.
 *  - The purchase itself is the client ProductView (layout D); buying continues on /checkout.
 *  - An old slug answers { redirect } and moves permanently to the new one; an unknown slug is a 404.
 *  - Orders switched off (public settings) keep the page readable; the buy button explains instead of continuing.
 *  - Structured data: the page's breadcrumbs.
 */
type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "Store.product" });
  const result = await getStoreProduct(slug);
  if (!result.ok || isRedirect(result.data)) return {};
  const p = result.data.product;
  const gift = p.kind === "GIFT_CARD";
  return getCatalogueMetadata({
    locale,
    path: `products/${p.slug}`,
    title: p.metaTitle || t("metaTitle", { name: p.name }),
    description: p.metaDescription || shortText(p.description ?? "") || t("metaFallback", { name: p.name }),
    image: p.cardImageUrl
      ? { url: p.cardImageUrl, width: gift ? 500 : 600, height: gift ? 700 : 800, alt: p.imageAlt || p.name }
      : null,
  });
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  // Translation
  const t = await getTranslations("Store.product");
  const tn = await getTranslations("Store.nav");

  // Page data
  const [[data, error], [settings]] = await Promise.all([
    catchError(() => getStoreProduct(slug)),
    catchError(() => getPublicSettings()),
  ]);
  if (error?.status === 404) notFound();
  if (data && isRedirect(data)) permanentRedirect(`/${locale}/products/${data.redirect}`);

  if (!data) {
    return (
      <div className="flex w-full flex-1 flex-col bg-page">
        <TitleBand crumbs={[]} title={t("errorTitle")} />
        <div className="container-page py-8 lg:py-12">
          <CatalogueState
            illustration="connection"
            title={t("errorTitle")}
            description={error ? errorMessage(error, locale as Locale) : ""}
          />
        </div>
      </div>
    );
  }

  // The product, in the page's shapes
  const view = toProductView(data.product);
  const card = toCatalogueProduct(
    {
      ...data.product,
      fromPrice: null,
      compareAtPrice: null,
      currency: "",
      onSale: false,
      regionCodes: view.regions.map((r) => r.code),
      tags: [],
    },
    locale,
  );
  const related = data.related.map((p) => toCatalogueProduct(p, locale));
  const url = absoluteUrl(locale, `products/${view.slug}`);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...buildBreadcrumbJsonLd(`${url}#breadcrumb`, [
            { name: tn("home"), url: absoluteUrl(locale, "") },
            { name: view.category.name, url: absoluteUrl(locale, view.category.href.slice(1)) },
            { name: view.name, url },
          ]),
        }}
      />
      <ProductView
        view={view}
        regions={card.regions}
        related={related}
        maxQuantity={settings?.maxOrderQuantity ?? 10}
        ordersEnabled={settings?.ordersEnabled ?? true}
        homeLabel={tn("home")}
      />
    </>
  );
}
