import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { absoluteUrl, hreflangLanguages } from "@/lib/meta/seo-host";

/* Home: canonical and the Arabic ↔ English pair (titles come from the store-wide defaults) */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: { canonical: absoluteUrl(locale), languages: hreflangLanguages() } };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <main className="min-h-screen bg-page" />;
}
