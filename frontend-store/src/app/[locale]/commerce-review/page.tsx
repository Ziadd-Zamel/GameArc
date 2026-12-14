import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { allowIndexing } from "@/config/site";
import { Showcase } from "./_showcase/showcase";
import "@/styles/ds.css";
import "@/styles/ds-kit.css";
import "@/styles/ds-refine.css";
import "@/styles/commerce.css";

export const metadata: Metadata = { title: "Commerce components review (internal)", robots: { index: false, follow: false } };

/**
 * Internal review of the phase 2 commerce components, on simulated data. Same gate as /design-review: the
 * public production store (the only build with STORE_INDEXING=on) answers 404.
 */
export default async function CommerceReviewPage({ params }: { params: Promise<{ locale: string }> }) {
  if (allowIndexing) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  return <Showcase locale={locale} />;
}
