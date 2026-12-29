import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { getServerList, getSteamCountries } from "@/lib/api/order.api";
import { getStoreProduct } from "@/lib/api/product.api";
import { getPublicSettings } from "@/lib/api/settings.api";
import { getCatalogueMetadata, shortText } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildBreadcrumbJsonLd, buildFaqNode, buildProductJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { isRedirect } from "@/lib/utils/is-redirect";
import { kindPath, productPath } from "@/lib/utils/product-path";

import ProductView from "./product-view";
import { openingChoice, toProductView } from "./to-product-view";

/*
 * The page of one product (GET /store/products/:slug) with its packages, priced for Egypt, and similar products:
 * /top-ups/:slug, /gift-cards/:slug and /gift-games/:slug, by its kind.
 *  - The purchase itself is the client ProductView (layout D); buying continues on /checkout.
 *  - An old slug answers { redirect } and moves permanently to the new one, and so does a product asked for
 *    under another kind (or the old /products/:slug); an unknown slug is a 404.
 *  - Orders switched off (public settings) keep the page readable; the buy button explains instead of continuing.
 *  - Structured data: the breadcrumbs, the Product with one Offer (the package the page opens on, at the price its
 *    summary shows; none when nothing can be bought or ordering is off) and the product's FAQPage (the answers are in the HTML: the FAQ tab is always rendered, hidden when closed).
 *  - Rendered per request for now (its API reads are cached 60s). ISR (revalidate 60) needs every layout above it
 *    to call setRequestLocale first: the store layout's parts read the locale via next-intl, which otherwise reads
 *    the request headers, and an ISR page doing that fails with DYNAMIC_SERVER_USAGE at runtime.
 */
export type ProductParams = { params: Promise<{ locale: string; slug: string }> };

/** The name of each kind's page in the menu (Store.nav) */
const KIND_NAME = { TOPUP: "topups", GIFT_CARD: "giftCards", STEAM_GAME: "giftGames" } as const;

/** The lowest price of a package that can be bought now (all regions), else of any package */
function lowestPrice(product: StoreProduct) {
  const packs = product.regions.flatMap((r) => r.packages);
  const priced = (list: StorePackage[]) =>
    list.map((p) => Number(p.price)).filter((n) => Number.isFinite(n) && n > 0);
  const buyable = priced(packs.filter((p) => p.inStock));
  const prices = buyable.length ? buyable : priced(packs);
  return prices.length ? Math.min(...prices) : null;
}

/** A price as the page writes it: 63, 1,250, 99.5 */
const priceText = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

export async function productMetadata({ params }: ProductParams): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.product" });
  const result = await getStoreProduct(slug);
  if (!result.ok || isRedirect(result.data)) return {};
  const p = result.data.product;
  const gift = p.kind === "GIFT_CARD";
  const steam = p.kind === "STEAM_GAME";
  // A link preview is wide: a game's wide artwork, when it has one, is not cut like its tall cover
  const cover = p.cardImageUrl ?? (steam ? p.imageUrl : null);
  const share =
    steam && p.bannerUrl
      ? { url: p.bannerUrl, width: 1920, height: 620 }
      : cover
        ? { url: cover, width: gift ? 500 : 600, height: gift ? 700 : 900 }
        : null;
  // Texts: the dashboard's SEO fields, else words buyers search for ("شحن … في مصر بالجنيه", "بطاقة … كود")
  // and the real lowest price when there is one
  const from = lowestPrice(p);
  const fromLine = from !== null ? t("metaFrom", { price: priceText(from) }) : "";
  const fallbackTitle = t(gift ? "metaTitleGift" : steam ? "metaTitleSteam" : "metaTitleTopup", {
    name: p.name,
  });
  const fallbackDescription = [
    shortText(p.description ?? "", 120) || t("metaFallback", { name: p.name }),
    fromLine,
  ]
    .filter(Boolean)
    .join(" ");
  return getCatalogueMetadata({
    locale,
    path: productPath(p.kind, p.slug).slice(1),
    title: p.metaTitle || fallbackTitle,
    description: p.metaDescription || fallbackDescription,
    image: share && { ...share, alt: p.imageAlt || p.name },
  });
}

/** `kind`: the page the visitor is on. Without it (the old address) the product always moves to its own page */
export default async function ProductPage({ params, kind }: ProductParams & { kind?: ProductKind }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  // Translation
  const tn = await getTranslations("Store.nav");

  // Page data
  const [[data, error], [settings]] = await Promise.all([
    catchError(() => getStoreProduct(slug)),
    catchError(() => getPublicSettings()),
  ]);
  if (error?.status === 404) notFound();
  if (data && isRedirect(data)) {
    // Straight to its page: the kind is read too when the old address did not say it, so there is one redirect, not two
    const [found] = await catchError(() => getStoreProduct(data.redirect));
    const next = found && !isRedirect(found) ? productPath(found.product.kind, data.redirect) : null;
    permanentRedirect(`/${locale}${next ?? `${kind ? kindPath(kind) : "/products"}/${data.redirect}`}`);
  }
  if (data && data.product.kind !== kind)
    permanentRedirect(`/${locale}${productPath(data.product.kind, data.product.slug)}`);

  // The API failed: an error answer (error.tsx), so search engines keep the page they know and come back
  if (!data) throw error;

  // The product, in the page's shapes
  const view = toProductView(data.product, locale);
  const card = toCatalogueProduct(
    {
      ...data.product,
      fromPrice: null,
      compareAtPrice: null,
      currency: "",
      onSale: false,
      loginTopup: view.fields.some((f) => f.kind === "PASSWORD"),
      regionCodes: view.regions.map((r) => r.code),
      tags: [],
    },
    locale,
  );
  const related = data.related.map((p) => toCatalogueProduct(p, locale));
  // Games with servers get their list here, so the page shows the select from the start (never a text box first,
  // and a slow list shows as loading)
  const firstPack = view.regions.flatMap((r) => r.groups.flatMap((g) => g.options)).find((o) => o.inStock);
  const [servers] =
    firstPack && view.fields.some((f) => f.kind === "SERVER_ID")
      ? await catchError(() => getServerList(firstPack.id))
      : [null];
  // A Steam game: the account countries, for the same reason
  const [steamCountries] =
    firstPack && view.kind === "STEAM_GAME"
      ? await catchError(() => getSteamCountries(firstPack.id))
      : [null];
  const url = absoluteUrl(locale, productPath(view.kind, view.slug).slice(1));

  // Structured data: breadcrumbs, the product and its offer, and its questions (all shown on the page)
  const choice = (settings?.ordersEnabled ?? true) ? openingChoice(view.regions) : null;
  const faqs = view.faqs.filter((f) => f.q && f.a);
  const graph = [
    buildBreadcrumbJsonLd(`${url}#breadcrumb`, [
      { name: tn("home"), url: absoluteUrl(locale, "") },
      { name: tn(KIND_NAME[view.kind]), url: absoluteUrl(locale, kindPath(view.kind).slice(1)) },
      { name: view.name, url },
    ]),
    buildProductJsonLd({
      url,
      name: view.name,
      description: shortText(view.description || view.content, 500) || null,
      images: [
        data.product.cardImageUrl ?? data.product.imageUrl,
        ...(view.kind === "STEAM_GAME" ? [data.product.bannerUrl, ...data.product.screenshots] : []),
      ].filter((src) => src !== null),
      brand: view.kind === "STEAM_GAME" ? (data.product.gameInfo?.publishers?.[0] ?? null) : null,
      category: view.category,
      sku: view.id,
      reviews: view.reviews,
      offer: choice && {
        id: choice.pack.id,
        // The region too when the product has several: a card for one country is not for sale in another
        name: view.regions.length > 1 ? `${choice.pack.name} · ${choice.region.name}` : choice.pack.name,
        price: choice.pack.price,
        currency: data.zone.currencyCode || "EGP",
      },
    }),
    ...(faqs.length
      ? [
          buildFaqNode(
            url,
            faqs.map((f) => ({ question: f.q, answer: f.a })),
          ),
        ]
      : []),
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      <ProductView
        view={view}
        regions={card.regions}
        related={related}
        servers={servers ?? null}
        steamCountries={steamCountries?.countries ?? null}
        firstPurchase={settings?.firstPurchase ?? null}
        ordersEnabled={settings?.ordersEnabled ?? true}
        homeLabel={tn("home")}
        kindLabel={tn(KIND_NAME[view.kind])}
      />
    </>
  );
}
