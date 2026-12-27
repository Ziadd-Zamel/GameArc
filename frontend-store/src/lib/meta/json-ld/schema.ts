import { storeUrl } from "@/config/site";
import { absoluteUrl } from "@/lib/meta/seo-host";
import type { StoreContact } from "@/lib/store-contact";

/*
 * schema.org builders for the store's structured data. Every node has a stable @id, so pages point at the one
 * Organization and WebSite (written once by the store layout) instead of repeating them. An @id means the same thing on
 * every page, so the store's name is the same in both languages (GameArc, also known as جيم آرك).
 * Only facts the store really has go in: no opening hours or prices that aren't shown, and ratings only from
 * the approved reviews of real buyers, on the page that shows them.
 */

type JsonLdNode = Record<string, unknown>;

export const ORGANIZATION_ID = `${storeUrl}/#organization`;
export const WEBSITE_ID = `${storeUrl}/#website`;

/** A profile link worth listing in sameAs: a real page, not the bare site of the network (the fallbacks) */
const isProfileUrl = (href: string) => {
  try {
    return new URL(href).pathname.replace(/\/+$/, "").length > 0;
  } catch {
    return false;
  }
};

/** The store itself: an online store in Egypt, its logo, how to reach support, and its social profiles */
export function buildOrganizationJsonLd(
  contact: StoreContact,
  names: { en: string; ar: string },
): JsonLdNode {
  const sameAs = contact.social
    .filter((s) => s.key !== "whatsapp" && isProfileUrl(s.href))
    .map((s) => s.href);
  const telephone = contact.whatsapp?.shown ?? contact.phone?.shown;
  return {
    "@type": "OnlineStore",
    "@id": ORGANIZATION_ID,
    name: names.en,
    alternateName: names.ar,
    url: `${storeUrl}/`,
    logo: { "@type": "ImageObject", url: `${storeUrl}/brand/logo-lockup.png`, width: 773, height: 202 },
    image: `${storeUrl}/brand/logo-stacked.png`,
    areaServed: { "@type": "Country", name: "Egypt" },
    currenciesAccepted: "EGP",
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        ...(telephone ? { telephone } : {}),
        ...(contact.email ? { email: contact.email.shown } : {}),
        areaServed: "EG",
        availableLanguage: ["Arabic", "English"],
      },
    ],
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** The website, published by the store, with its search (the /shop?q= search box) for the sitelinks search box */
export function buildWebSiteJsonLd(locale: string, names: { en: string; ar: string }): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${storeUrl}/`,
    name: names.en,
    alternateName: names.ar,
    inLanguage: ["ar-EG", "en-EG"],
    publisher: { "@id": ORGANIZATION_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl(locale, "shop")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Breadcrumbs, in order (home first). Each item needs its full URL. */
export function buildBreadcrumbJsonLd(id: string, items: { name: string; url: string }[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    "@id": id,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * A catalogue listing (one kind's products, or a game series): a CollectionPage holding an ItemList of what it shows,
 * in order, and its breadcrumbs (home first, this page last). `url` is the page's canonical address, with ?page= from
 * page 2 on, where `before` says how many items the earlier pages hold.
 */
export function buildCollectionPageJsonLd(input: {
  locale: string;
  url: string;
  name: string;
  description: string | null;
  image?: string | null;
  items: { name: string; url: string; image?: string | null }[];
  before?: number;
  breadcrumbs: { name: string; url: string }[];
}): JsonLdNode {
  const breadcrumbId = `${input.url}#breadcrumb`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${input.url}#webpage`,
        url: input.url,
        name: input.name,
        ...(input.description ? { description: input.description } : {}),
        ...(input.image ? { primaryImageOfPage: { "@type": "ImageObject", url: input.image } } : {}),
        inLanguage: input.locale === "ar" ? "ar-EG" : "en-EG",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORGANIZATION_ID },
        breadcrumb: { "@id": breadcrumbId },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: input.items.length,
          itemListElement: input.items.map((item, i) => ({
            "@type": "ListItem",
            position: (input.before ?? 0) + i + 1,
            name: item.name,
            url: item.url,
            ...(item.image ? { image: item.image } : {}),
          })),
        },
      },
      buildBreadcrumbJsonLd(breadcrumbId, input.breadcrumbs),
    ],
  };
}

/**
 * A product page: the Product with one Offer, a package a visitor can buy now at the price the page shows for it.
 * Not an AggregateOffer over every package: that is for one item sold by several sellers, while our packages are
 * different amounts. Without such a package the product goes in with no offer. A brand only where the catalogue has
 * one (a Steam game's publisher).
 */
export function buildProductJsonLd(input: {
  url: string;
  name: string;
  description: string | null;
  images: string[];
  brand: string | null;
  category: string;
  sku: string;
  offer: { id: string; name: string; price: number; currency: string } | null;
  reviews: ProductReviews;
}): JsonLdNode {
  const { offer, reviews } = input;
  return {
    "@type": "Product",
    "@id": `${input.url}#product`,
    url: input.url,
    name: input.name,
    sku: input.sku,
    category: input.category,
    ...(input.description ? { description: input.description } : {}),
    ...(input.images.length ? { image: input.images } : {}),
    ...(input.brand ? { brand: { "@type": "Brand", name: input.brand } } : {}),
    ...(reviews.count > 0 && reviews.average
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviews.average,
            reviewCount: reviews.count,
          },
          // Google needs a name: a review without one is only counted
          review: reviews.data
            .filter((r) => r.authorName)
            .map((r) => ({
              "@type": "Review",
              reviewRating: { "@type": "Rating", ratingValue: r.rating },
              author: { "@type": "Person", name: r.authorName },
              datePublished: r.createdAt.slice(0, 10),
              ...(r.comment ? { reviewBody: r.comment } : {}),
            })),
        }
      : {}),
    ...(offer && Number.isFinite(offer.price) && offer.price > 0
      ? {
          offers: {
            "@type": "Offer",
            url: input.url,
            name: offer.name,
            sku: offer.id,
            price: offer.price.toFixed(2),
            priceCurrency: offer.currency,
            availability: "https://schema.org/InStock",
            seller: { "@id": ORGANIZATION_ID },
          },
        }
      : {}),
  };
}

/** Questions and answers shown on a page (the home FAQ). Only text that is visible on the page goes in. */
export function buildFaqJsonLd(url: string, items: { question: string; answer: string }[]): JsonLdNode {
  return { "@context": "https://schema.org", ...buildFaqNode(url, items) };
}

/** The FAQPage node alone, for a page that writes several nodes in one @graph (the product page) */
export function buildFaqNode(url: string, items: { question: string; answer: string }[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

const PAGE_TYPE: Record<StorePageKey, string> = {
  about: "AboutPage",
  contact: "ContactPage",
  delivery: "WebPage",
  terms: "WebPage",
  privacy: "WebPage",
  refund: "WebPage",
};

/** A store text page: its own type (AboutPage, ContactPage or WebPage), its breadcrumbs, and when it changed */
export function buildInfoPageJsonLd(input: {
  key: StorePageKey;
  locale: string;
  name: string;
  description: string | null;
  updatedAt: string | null;
  homeName: string;
}): JsonLdNode {
  const url = absoluteUrl(input.locale, input.key);
  const breadcrumbId = `${url}#breadcrumb`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": PAGE_TYPE[input.key],
        "@id": `${url}#webpage`,
        url,
        name: input.name,
        ...(input.description ? { description: input.description } : {}),
        inLanguage: input.locale === "ar" ? "ar-EG" : "en-EG",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORGANIZATION_ID },
        publisher: { "@id": ORGANIZATION_ID },
        breadcrumb: { "@id": breadcrumbId },
        ...(input.updatedAt ? { dateModified: input.updatedAt } : {}),
      },
      buildBreadcrumbJsonLd(breadcrumbId, [
        { name: input.homeName, url: absoluteUrl(input.locale) },
        { name: input.name, url },
      ]),
    ],
  };
}
