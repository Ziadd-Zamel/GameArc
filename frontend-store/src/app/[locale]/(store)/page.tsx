import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getStoreHome } from "@/lib/api/home.api";
import { absoluteUrl, hreflangLanguages } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import HomeHero from "./_components/home-hero";

type Props = { params: Promise<{ locale: string }> };

/* Home: canonical and the Arabic ↔ English pair (titles come from the store-wide defaults) */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: { canonical: absoluteUrl(locale), languages: hreflangLanguages() } };
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Home data (slides and products); the next sections show their own error states
  const [home] = await catchError(() => getStoreHome());

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {home ? <HomeHero home={home} locale={locale} /> : null}
    </div>
  );
}
