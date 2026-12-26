import type { Metadata } from "next";
import { CreditCardIcon, GlobeIcon, KeyRoundIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import AllProducts from "@/components/features/catalogue/all-products";
import ProductRail from "@/components/features/catalogue/product-rail";
import ReloadPage from "@/components/features/catalogue/reload-page";
import Spotlight from "@/components/features/catalogue/spotlight";
import { toSpotlight } from "@/components/features/catalogue/to-spotlight";
import { StepsLine } from "@/components/features/layout/steps-line";
import { getStoreHome } from "@/lib/api/home.api";
import { getAllOfKind } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { productPath } from "@/lib/utils/product-path";

/*
 * /gift-cards: the digital cards. A banner with the most asked-for ones (the dashboard's picks first), two special rows:
 * cards for a store or platform (the "gift-cards" category) and cards for one game (any other category), then every
 * card with a search, and how a card is bought.
 */
type Props = { params: Promise<{ locale: string }> };

const STORES = "gift-cards";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.giftCardsPage" });
  return getCatalogueMetadata({
    locale,
    path: "gift-cards",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function GiftCardsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Translation
  const t = await getTranslations("Store.giftCardsPage");
  const ts = await getTranslations("Store");

  // Page data. A failed refresh keeps the last good page; a build runs without the API (see the home page)
  const [[products, error], [home]] = await Promise.all([
    catchError(() => getAllOfKind("GIFT_CARD")),
    catchError(() => getStoreHome()),
  ]);
  if (error && process.env.NEXT_PHASE !== "phase-production-build") throw error;
  if (!products) return <ReloadPage />;

  const sold = products.filter((p) => p.fromPrice !== null);
  const featured = toSpotlight(
    products,
    [...(home?.popular ?? []), ...(home?.giftCards ?? [])],
    locale,
    false,
  );
  const url = absoluteUrl(locale, "gift-cards");

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {products.length ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("title"),
            description: t("metaDescription"),
            items: products.map((p) => ({
              name: p.name,
              url: absoluteUrl(locale, productPath(p.kind, p.slug).slice(1)),
              image: p.imageUrl ?? undefined,
            })),
            breadcrumbs: [
              { name: ts("nav.home"), url: absoluteUrl(locale) },
              { name: t("title"), url },
            ],
          })}
        />
      ) : null}

      <Spotlight
        look="card"
        title={t("title")}
        subtitle={t("subtitle")}
        action={t("action")}
        items={featured}
      />
      <ProductRail
        id="cards-stores"
        title={t("stores.title")}
        subtitle={t("stores.text")}
        products={sold.filter((p) => p.category.slug === STORES)}
        locale={locale}
      />
      <ProductRail
        id="cards-games"
        title={t("games.title")}
        subtitle={t("games.text")}
        products={sold.filter((p) => p.category.slug !== STORES)}
        locale={locale}
        band
      />
      <AllProducts kind="GIFT_CARD" products={products} title={t("all")} searchLabel={t("search")} />

      <section aria-labelledby="cards-how" className="w-full border-t border-line-subtle py-10 lg:py-14">
        <div className="container-page flex flex-col gap-7 lg:gap-9">
          <h2
            id="cards-how"
            className="text-center font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]"
          >
            {t("howTitle")}
          </h2>
          <StepsLine
            steps={[
              { icon: <GlobeIcon aria-hidden />, title: t("how.value.title"), text: t("how.value.text") },
              { icon: <CreditCardIcon aria-hidden />, title: t("how.pay.title"), text: t("how.pay.text") },
              { icon: <KeyRoundIcon aria-hidden />, title: t("how.code.title"), text: t("how.code.text") },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
