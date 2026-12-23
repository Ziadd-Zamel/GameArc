import type { Metadata } from "next";
import { SearchIcon, XIcon } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import CataloguePagination from "@/components/features/catalogue/catalogue-pagination";
import CatalogueState from "@/components/features/catalogue/catalogue-state";
import KindFilter from "@/components/features/catalogue/kind-filter";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import TitleBand from "@/components/features/layout/title-band";
import { buttonVariants } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getStoreProducts } from "@/lib/api/product.api";
import { errorMessage } from "@/lib/errors/messages";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";

/*
 * /shop, the store: every product (GET /store/products), 24 to a page.
 *  - A search box on the page (?q=, a plain form, so it works before any script loads) and the type chips
 *    (All / Direct top-ups / Gift cards, ?kind=).
 *  - The products as the approved ProductCard, two columns on phones up to five on wide screens, then page links.
 *  - A search or filter with no match shows the kit's empty state with a way back to everything.
 *  - Only the plain list is indexed (a search or filter is not); page 2 and on are their own pages; past the last
 *    page is a 404.
 *  - Structured data: a CollectionPage listing this page's products, and its breadcrumbs.
 */
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; kind?: string; q?: string }>;
};

const LIMIT = 24;
const KIND_VALUES: ProductKind[] = ["TOPUP", "GIFT_CARD"];

/** The page, filter and search from the address; anything odd falls back to page 1 / all / no search */
function readQuery(query: { page?: string; kind?: string; q?: string }) {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const kind = KIND_VALUES.includes(query.kind as ProductKind) ? (query.kind as ProductKind) : null;
  const q = (query.q ?? "").trim().slice(0, 80);
  return { page, kind, q };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { page, kind, q } = readQuery(await searchParams);
  const t = await getTranslations({ locale, namespace: "Store.shop" });
  return getCatalogueMetadata({
    locale,
    path: "shop",
    title: t("metaTitle"),
    description: t("metaDescription"),
    page,
    index: !kind && !q,
  });
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { page, kind, q } = readQuery(await searchParams);

  // Translation
  const t = await getTranslations("Store.shop");
  const tc = await getTranslations("Store.category");
  const tf = await getTranslations("Store.footer");
  const ts = await getTranslations("Store");

  // Page data
  const [result, error] = await catchError(() =>
    getStoreProducts({ page, limit: LIMIT, ...(kind ? { kind } : {}), ...(q ? { q } : {}) }),
  );
  // A page number past the end is not a page (as on the category pages)
  if (result && page > Math.max(1, result.meta.totalPages)) notFound();
  const filtered = Boolean(kind || q);
  const data = result;
  const products = (data?.data ?? []).map((p) => toCatalogueProduct(p, locale));
  const total = data?.meta.total ?? 0;
  // Nothing found: the shop's first products, so the page is not a dead end
  const [suggested] =
    data && !products.length && filtered ? await catchError(() => getStoreProducts({ limit: 12 })) : [null];
  const others = (suggested?.data ?? []).filter((p) => p.fromPrice !== null).slice(0, 6);

  // Structured data (the plain list only)
  const url = absoluteUrl(locale, "shop");
  const schema =
    products.length && !filtered
      ? buildCollectionPageJsonLd({
          locale,
          url,
          name: t("title"),
          description: t("metaDescription"),
          items: products.map((p) => ({
            name: p.name,
            url: absoluteUrl(locale, p.href.slice(1)),
            image: p.art?.src,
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

      <TitleBand
        crumbs={[]}
        title={t("title")}
        meta={
          data && !filtered ? (
            <p className="text-[14px] font-semibold text-fg-muted">{ts("products", { n: total })}</p>
          ) : null
        }
      >
        <p className="max-w-[40rem] text-[15px] leading-7 text-fg-muted">{t("subtitle")}</p>
      </TitleBand>

      <div className="container-page flex flex-col gap-5 py-6 lg:gap-7 lg:py-10">
        {/* Search and type: one row from md */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <form
            role="search"
            action=""
            method="get"
            className="w-full md:max-w-[17rem] md:shrink lg:max-w-md"
          >
            {kind ? <input type="hidden" name="kind" value={kind} /> : null}
            <InputGroup>
              <InputGroupAddon>
                <SearchIcon aria-hidden />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                name="q"
                defaultValue={q}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchLabel")}
                enterKeyHint="search"
              />
              {q ? (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton asChild aria-label={t("clearSearch")}>
                    <Link href={kind ? `/shop?kind=${kind}` : "/shop"}>
                      <XIcon aria-hidden />
                    </Link>
                  </InputGroupButton>
                </InputGroupAddon>
              ) : null}
            </InputGroup>
          </form>
          <KindFilter current={kind} />
        </div>

        {q && data && total > 0 ? (
          <p className="text-[14px] text-fg-muted">{t("resultsFor", { n: total, q })}</p>
        ) : null}

        {error || !data ? (
          <CatalogueState
            illustration="connection"
            title={t("errorTitle")}
            description={error ? errorMessage(error, locale as Locale) : ""}
          />
        ) : products.length ? (
          <>
            <ul
              aria-label={t("listLabel")}
              className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-8 xl:grid-cols-5"
            >
              {products.map((product, i) => (
                <li key={product.id}>
                  <ProductCard
                    product={product}
                    sizes="(min-width: 1280px) 220px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 46vw"
                    priority={i < 4}
                  />
                </li>
              ))}
            </ul>
            <CataloguePagination
              path="/shop"
              page={page}
              totalPages={data.meta.totalPages}
              kind={kind}
              q={q || null}
            />
          </>
        ) : (
          <>
            <CatalogueState
              illustration={filtered ? "search" : "products"}
              title={q ? t("noResultsTitle", { q }) : filtered ? tc("emptyFilteredTitle") : t("emptyTitle")}
              description={q ? t("noResultsText") : filtered ? tc("emptyFilteredText") : t("emptyText")}
              action={
                filtered ? (
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
                      {tc("showAll")}
                    </Link>
                    {q ? (
                      <Link href="/contact" className={buttonVariants({ variant: "ghost" })}>
                        {ts("search.ask")}
                      </Link>
                    ) : null}
                  </div>
                ) : null
              }
            />
            {others.length ? (
              <section aria-labelledby="shop-others" className="flex flex-col gap-4">
                <h2 id="shop-others" className="font-heading text-[20px] font-bold text-fg-strong">
                  {ts("search.suggested")}
                </h2>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-6">
                  {others.map((p) => (
                    <li key={p.id}>
                      <ProductCard
                        product={toCatalogueProduct(p, locale)}
                        sizes="(min-width: 1024px) 190px, (min-width: 640px) 31vw, 46vw"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
