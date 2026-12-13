import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Review } from "./_review/review";
import "./_review/review.css";

export const metadata: Metadata = { title: "Design review (internal)", robots: { index: false, follow: false } };

/** Review of three candidate visual directions, open to everyone. Sample data only; nothing calls the API. */
export default async function DesignReviewPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Review locale={locale} />;
}
