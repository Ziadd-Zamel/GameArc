import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { allowIndexing } from "@/config/site";
import { ProductReview } from "./review";
import "@/styles/ds.css";
import "@/styles/ds-kit.css";
import "@/styles/ds-refine.css";
import "@/styles/commerce.css";
import "@/styles/product-art.css";
import "@/styles/cards.css";
import "@/styles/topup-card.css";
import "@/styles/pdp.css";

export const metadata: Metadata = {
  title: "Product page preview (internal)",
  robots: { index: false, follow: false },
};

/**
 * Internal preview of the top-up product details page in three layouts, on isolated data (see _data.ts). Same gate
 * as the other review pages: the public production store (the only build with STORE_INDEXING=on) answers 404.
 * Nothing on this page orders, pays or contacts a provider.
 */
export default async function ProductReviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (allowIndexing) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  return <ProductReview locale={locale} />;
}
