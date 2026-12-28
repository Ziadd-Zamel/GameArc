import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CreditCardIcon, GlobeIcon, KeyRoundIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import AllProducts from "@/components/features/catalogue/all-products";
import { ALL_PRODUCTS_LIMIT } from "@/components/features/catalogue/all-products-limit";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { StepsLine } from "@/components/features/layout/steps-line";
import { getAllOfKind, getStoreProducts } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl, pagedUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { productPath } from "@/lib/utils/product-path";
import CardsStage from "./_components/cards-stage";

/*
 * /gift-cards: the digital cards. Five big cards in 3D, then every card, 15 a page, with a search for gift cards only
 * (?q=, not indexed), and how a card is bought.
 */
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

const readPage = (query: Record<string, string | undefined>) =>
  Math.max(1, Math.floor(Number(query.page)) || 1);

/** The banner's cards, the one it starts on first, by the end of their address */
const BIGGEST = ["steam-wallet", "google-play", "apple-gift-card", "valorant", "playstation-store"];

const readSearch = (query: Record<string, string | undefined>) => (query.q ?? "").trim().slice(0, 80);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.giftCardsPage" });
  const query = await searchParams;
  return getCatalogueMetadata({
    locale,
    path: "gift-cards",
    title: t("metaTitle"),
    description: t("metaDescription"),
    page: readPage(query),
    index: !readSearch(query),
  });
}

export default async function GiftCardsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const page = readPage(query);
  const q = readSearch(query);

  // Translation
  const t = await getTranslations("Store.giftCardsPage");
  const ts = await getTranslations("Store");

  // Page data: this page of the list, and every one for the banner (stays on the server)
  const [[list, error], [products, allError]] = await Promise.all([
    catchError(() =>
      getStoreProducts({ kind: "GIFT_CARD", page, limit: ALL_PRODUCTS_LIMIT, ...(q ? { q } : {}) }),
    ),
    catchError(() => getAllOfKind("GIFT_CARD")),
  ]);
  if (error) throw error;
  if (allError) throw allError;
  if (page > Math.max(1, list.meta.totalPages)) notFound();

  // A card that is not sold now leaves the banner
  const biggest = BIGGEST.flatMap((slug) =>
    products.filter((p) => p.slug === slug && p.imageUrl && p.fromPrice !== null),
  );
  const url = pagedUrl(absoluteUrl(locale, "gift-cards"), page);

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {list.data.length && !q ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("title"),
            description: t("metaDescription"),
            before: (page - 1) * ALL_PRODUCTS_LIMIT,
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
      <AllProducts kind="GIFT_CARD" initial={{ q, page, data: list }} />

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
