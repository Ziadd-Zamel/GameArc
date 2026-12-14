import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { allowIndexing } from "@/config/site";
import { StorefrontReview } from "./review";
import "@/styles/ds.css";
import "@/styles/ds-kit.css";
import "@/styles/ds-refine.css";
import "@/styles/commerce.css";
import "@/styles/cards.css";
import "@/styles/topup-card.css";
import "@/styles/category-card.css";
import "@/styles/product-art.css";
import "@/styles/pdp.css";
import "@/styles/options.css";
import "@/styles/storefront.css";
import "../options-review/review.css";
import "./review.css";

export const metadata: Metadata = {
  title: "Storefront components (internal)",
  robots: { index: false, follow: false },
};

/**
 * Internal design-system preview of ten storefront components, on isolated data (see _data.ts). Same gate as the
 * other review pages: the public production store (the only build with STORE_INDEXING=on) answers 404. Nothing on
 * this page orders, pays or contacts a provider.
 */
export default async function StorefrontReviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (allowIndexing) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  return <StorefrontReview locale={locale} />;
}
