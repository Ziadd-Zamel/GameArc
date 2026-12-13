import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { designReviewEnabled } from "@/config/site";
import { Review } from "./_review/review";
import "./_review/review.css";

export const metadata: Metadata = { title: "Design review (internal)", robots: { index: false, follow: false } };

/**
 * Internal review of three candidate visual directions. Answers 404 unless running `next dev` or built with
 * DESIGN_REVIEW=on (config/site.ts), so production never serves it. Sample data only; nothing calls the API.
 */
export default async function DesignReviewPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!designReviewEnabled) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  return <Review locale={locale} />;
}
