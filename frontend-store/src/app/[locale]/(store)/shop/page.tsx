import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import TitleBand from "@/components/features/layout/title-band";
import { permanentRedirect } from "@/i18n/navigation";
import { getStoreProducts } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import catchError from "@/lib/utils/catch-error";
import ShopBrowser from "./_components/shop-browser";

// Made on every visit: it reads the request (see generateStaticParams in the [locale] layout)
export const dynamic = "force-dynamic";

/*
 * /shop, the store: every product (GET /store/products), 24 to a page.
 *  - The search box, the type chips, the products and the page links are ShopBrowser: it starts from the list read
 *    here, then changes only the products as the customer types or chooses (?q= ?kind= ?page=), with no page load.
 *  - The title band never changes with a search or a filter.
 *  - Not indexed: it is where a search ends, and every product is on the page of its own kind. Past the last page is
 *    a 404.
 */
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; kind?: string; q?: string }>;
};

const LIMIT = 24;
/** Each type has its own page: the old addresses of the filtered store go there */
const KIND_PAGE: Partial<Record<ProductKind, string>> = {
  TOPUP: "/top-ups",
  GIFT_CARD: "/gift-cards",
  STEAM_GAME: "/gift-games",
};
const KIND_VALUES: ProductKind[] = ["TOPUP", "GIFT_CARD", "STEAM_GAME"];

/** The page, filter and search from the address; anything odd falls back to page 1 / all / no search */
function readQuery(query: { page?: string; kind?: string; q?: string }) {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const kind = KIND_VALUES.includes(query.kind as ProductKind) ? (query.kind as ProductKind) : null;
  const q = (query.q ?? "").trim().slice(0, 80);
  return { page, kind, q };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { page } = readQuery(await searchParams);
  const t = await getTranslations({ locale, namespace: "Store.shop" });
  return getCatalogueMetadata({
    locale,
    path: "shop",
    title: t("metaTitle"),
    description: t("metaDescription"),
    page,
    index: false,
  });
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { page, kind, q } = readQuery(await searchParams);
  const own = kind && !q ? KIND_PAGE[kind] : undefined;
  if (own) permanentRedirect({ href: own, locale });

  // Translation
  const t = await getTranslations("Store.shop");
  const ts = await getTranslations("Store");

  // Page data
  const [result] = await catchError(() =>
    getStoreProducts({ page, limit: LIMIT, ...(kind ? { kind } : {}), ...(q ? { q } : {}) }),
  );
  // A page number past the end is not a page (as on the category pages)
  if (result && page > Math.max(1, result.meta.totalPages)) notFound();
  const filtered = Boolean(kind || q);
  const data = result;
  // The top of the page never changes with a search or a filter: it always counts the whole store
  const [[whole], [games]] = await Promise.all([
    filtered ? catchError(() => getStoreProducts({ limit: 1 })) : [data],
    catchError(() => getStoreProducts({ kind: "STEAM_GAME", limit: 1 })),
  ]);
  const storeTotal = whole?.meta.total ?? 0;

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <TitleBand
        crumbs={[]}
        title={t("title")}
        meta={
          storeTotal ? (
            <p className="text-[14px] font-semibold text-fg-muted">{ts("products", { n: storeTotal })}</p>
          ) : null
        }
      >
        <p className="max-w-[40rem] text-[15px] leading-7 text-fg-muted">{t("subtitle")}</p>
      </TitleBand>

      <div className="container-page flex flex-col gap-5 py-6 lg:gap-7 lg:py-10">
        <ShopBrowser initial={{ q, kind, page, data }} limit={LIMIT} steam={Boolean(games?.meta.total)} />
      </div>
    </div>
  );
}
