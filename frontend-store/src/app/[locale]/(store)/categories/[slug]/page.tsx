import type { Metadata } from "next";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getStoreCategory } from "@/lib/api/category.api";
import { errorMessage } from "@/lib/errors/messages";
import { getCatalogueMetadata, shortText } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import { sampleCategoryPage } from "@/lib/dev/sample-data";
import catchError from "@/lib/utils/catch-error";
import { isRedirect } from "@/lib/utils/is-redirect";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import TitleBand from "@/components/features/layout/title-band";
import CataloguePagination from "@/components/features/catalogue/catalogue-pagination";
import KindFilter from "@/components/features/catalogue/kind-filter";

/*
 * /categories/:slug: a category and its products (GET /store/categories/:slug), 24 to a page.
 *  - Title band: breadcrumbs, the category's 4:5 artwork (whole), its name, product count and first lines.
 *  - The type filter (All / Direct top-ups / Gift cards) when the category sells both; ?kind= in the address.
 *  - The products as the approved ProductCard, two columns on phones up to five on wide screens.
 *  - Page links (?page=), then the category's full description ("About …") for shoppers and search engines.
 *  - An old slug answers { redirect } and moves permanently to the new one; an unknown slug is a 404.
 *  - Structured data: a CollectionPage listing this page's products, and its breadcrumbs.
 */
type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ page?: string; kind?: string }>;
};

const LIMIT = 24;
const KIND_VALUES: ProductKind[] = ["TOPUP", "GIFT_CARD"];

/** The page and filter from the address, with anything odd falling back to page 1 / all types */
function readQuery(query: { page?: string; kind?: string }) {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const kind = KIND_VALUES.includes(query.kind as ProductKind) ? (query.kind as ProductKind) : null;
  return { page, kind };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const { page, kind } = readQuery(await searchParams);
  const t = await getTranslations({ locale, namespace: "Store.category" });

  // The same cached read the page uses
  const result = await getStoreCategory(slug, {
    page,
    limit: LIMIT,
    ...(kind ? { kind } : {}),
  });
  if (!result.ok || isRedirect(result.data)) return {};
  const category = result.data.category;

  // Texts: the dashboard's SEO fields, else the name and the description's first lines
  const name = category.name ?? "";
  const title = category.metaTitle || t("metaTitle", { name });
  const description =
    category.metaDescription || shortText(category.description ?? "") || t("metaFallback", { name });
  const image = category.imageUrl
    ? {
        url: category.imageUrl,
        width: 1080,
        height: 1350,
        alt: category.imageAlt || name,
      }
    : null;

  return getCatalogueMetadata({
    locale,
    path: `categories/${category.slug}`,
    title,
    description,
    page: kind ? undefined : page,
    image,
    index: !kind,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const { page, kind } = readQuery(await searchParams);

  // Translation
  const t = await getTranslations("Store.category");
  const tc = await getTranslations("Store.categories");
  const tf = await getTranslations("Store.footer");
  const ts = await getTranslations("Store");

  // Page data
  const [data, error] = await catchError(() =>
    getStoreCategory(slug, { page, limit: LIMIT, ...(kind ? { kind } : {}) }),
  );
  if (error?.status === 404) notFound();
  if (data && isRedirect(data)) permanentRedirect(`/${locale}/categories/${data.redirect}`);

  // Connection problem: the band with the page's place, and the error state
  if (!data) {
    return (
      <div className="flex w-full flex-1 flex-col bg-page">
        <TitleBand crumbs={[{ label: tc("title"), href: "/categories" }]} title={tc("title")} />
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

  // A page number past the end
  if (data.meta.totalPages > 0 && page > data.meta.totalPages) notFound();

  // Local design work only: sample items fill the unfiltered short list (never in production)
  const listing = kind ? data : sampleCategoryPage(data);

  // Category texts and products, in the page's language
  const category = data.category;
  const name = category.name ?? "";
  const paragraphs = (category.description || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const products = listing.data.map((p) => toCatalogueProduct(p, locale));
  const path = `/categories/${category.slug}`;

  // The type filter only when the category sells both types (or one is already chosen)
  const kinds = new Set(listing.data.map((p) => p.kind));
  const showFilter = kind !== null || kinds.size > 1;

  // Structured data
  const url = absoluteUrl(locale, `categories/${category.slug}`);
  const schema = buildCollectionPageJsonLd({
    locale,
    url,
    name,
    description: shortText(paragraphs[0]) || null,
    image: category.imageUrl,
    items: products.map((p) => ({
      name: p.name,
      url: absoluteUrl(locale, p.href.slice(1)),
      image: p.art?.src,
    })),
    breadcrumbs: [
      { name: tf("home"), url: absoluteUrl(locale) },
      { name: tc("title"), url: absoluteUrl(locale, "categories") },
      { name, url },
    ],
  });

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <JsonLd data={schema} />

      <TitleBand
        crumbs={[{ label: tc("title"), href: "/categories" }]}
        title={name}
        meta={
          <p className="text-[14px] font-semibold text-fg-muted">
            {ts("products", { n: category.productCount })}
          </p>
        }
        media={
          category.imageUrl ? (
            <span className="relative block aspect-[4/5] w-16 flex-none overflow-hidden rounded-[12px] bg-[#142443] shadow-[0_10px_22px_-16px_rgb(11_26_58/0.55)] sm:w-[120px] sm:rounded-[18px]">
              <Image src={category.imageUrl} alt="" fill sizes="120px" priority className="object-cover" />
            </span>
          ) : null
        }
      >
        {paragraphs[0] ? (
          <p className="line-clamp-3 max-w-[44rem] text-[15px] leading-7 text-fg-body">{paragraphs[0]}</p>
        ) : null}
      </TitleBand>

      <div className="container-page flex flex-col gap-6 py-6 lg:gap-8 lg:py-10">
        {showFilter ? <KindFilter current={kind} /> : null}

        {products.length ? (
          <>
            <ul
              aria-label={t("listLabel", { name })}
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
            <CataloguePagination path={path} page={page} totalPages={data.meta.totalPages} kind={kind} />
          </>
        ) : (
          <CatalogueState
            illustration={kind ? "filters" : "products"}
            title={kind ? t("emptyFilteredTitle") : t("emptyTitle")}
            description={kind ? t("emptyFilteredText") : t("emptyText")}
            action={
              kind ? (
                <Link href={path} className={buttonVariants({ variant: "outline" })}>
                  {t("showAll")}
                </Link>
              ) : (
                <Link href="/categories" className={buttonVariants({ variant: "outline" })}>
                  {t("otherCategories")}
                </Link>
              )
            }
          />
        )}

        {/* About the category: the full description, for shoppers and search engines */}
        {paragraphs.length ? (
          <section
            aria-labelledby="category-about"
            className="mt-4 flex max-w-[48rem] flex-col gap-3 border-t border-line-subtle pt-8"
          >
            <h2
              id="category-about"
              className="text-[19px] leading-snug font-bold text-fg-strong sm:text-[21px]"
            >
              {t("about", { name })}
            </h2>
            {paragraphs.map((p, i) => (
              <p key={i} className="text-[15px] leading-[1.9] text-pretty text-fg-body">
                {p}
              </p>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  );
}
