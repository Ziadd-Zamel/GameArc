import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { allowIndexing } from "@/config/site";
import { Board } from "./_board/board";
import "@/styles/ds.css";
import "@/styles/ds-kit.css";
import "@/styles/ds-refine.css";

export const metadata: Metadata = { title: "Design system review (internal)", robots: { index: false, follow: false } };

/**
 * Internal design system board. Available locally and on the development deployment; hidden on the public
 * production store, which is the only build with STORE_INDEXING=on (see config/site.ts). No new variable.
 */
export default async function DesignReviewPage({ params }: { params: Promise<{ locale: string }> }) {
  if (allowIndexing) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  return <Board locale={locale} />;
}
