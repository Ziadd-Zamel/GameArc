import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CreditCardIcon, GlobeIcon, KeyRoundIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import AllProducts, { ALL_PRODUCTS_LIMIT } from "@/components/features/catalogue/all-products";
import ProductRail from "@/components/features/catalogue/product-rail";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { StepsLine } from "@/components/features/layout/steps-line";
import { getStoreHome } from "@/lib/api/home.api";
import { getAllOfKind, getStoreProducts } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { productPath } from "@/lib/utils/product-path";
import CardsStage from "./_components/cards-stage";

/*
 * /gift-cards: the digital cards. The five biggest cards on a stage (the dashboard's picks first), two special
 * rows of the others: cards for a store or platform (the "gift-cards" category) and cards for one game (any other category), then every
 * card, 15 a page, and how a card is bought.
 */
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

const readPage = (query: Record<string, string | undefined>) =>
  Math.max(1, Math.floor(Number(query.page)) || 1);

const STORES = "gift-cards";
/** Cards in the banner */
const BIGGEST = 5;

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.giftCardsPage" });
  return getCatalogueMetadata({
    locale,
    path: "gift-cards",
    title: t("metaTitle"),
    description: t("metaDescription"),
    page: readPage(await searchParams),
  });
}

export default async function GiftCardsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const page = readPage(await searchParams);

  // Translation
  const t = await getTranslations("Store.giftCardsPage");
  const ts = await getTranslations("Store");

  // Page data: this page of the list, and every one for the banner and the rows above it (stays on the server)
  const [[list, error], [products, allError], [home]] = await Promise.all([
    catchError(() => getStoreProducts({ kind: "GIFT_CARD", page, limit: ALL_PRODUCTS_LIMIT })),
    catchError(() => getAllOfKind("GIFT_CARD")),
    catchError(() => getStoreHome()),
  ]);
  if (error) throw error;
  if (allError) throw allError;
  if (page > Math.max(1, list.meta.totalPages)) notFound();

  const sold = products.filter((p) => p.fromPrice !== null);
  // The banner shows the dashboard's picks first, then other cards for a store or platform; the rows leave them out
  const biggest = [
    ...new Set([
      ...(home?.giftCards ?? []).flatMap((pick) => sold.filter((p) => p.id === pick.id && p.imageUrl)),
      ...sold.filter((p) => p.category.slug === STORES && p.imageUrl),
    ]),
  ].slice(0, BIGGEST);
  const others = sold.filter((p) => !biggest.includes(p));
  const url = absoluteUrl(locale, "gift-cards");

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {list.data.length ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("title"),
            description: t("metaDescription"),
            items: list.data.map((p) => ({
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

      <CardsStage cards={biggest.map((p) => toCatalogueProduct(p, locale))} />
      <ProductRail
        id="cards-stores"
        title={t("stores.title")}
        subtitle={t("stores.text")}
        products={others.filter((p) => p.category.slug === STORES)}
        locale={locale}
      />
      <ProductRail
        id="cards-games"
        title={t("games.title")}
        subtitle={t("games.text")}
        products={others.filter((p) => p.category.slug !== STORES)}
        locale={locale}
      />
      <AllProducts path="/gift-cards" list={list} title={t("all")} />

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
