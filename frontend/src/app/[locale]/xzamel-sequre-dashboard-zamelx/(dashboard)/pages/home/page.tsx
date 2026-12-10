import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import HomePageManager from "./_components/home-page-manager";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("HomePage");
  return { title: t("title") };
}

/** The store home page, top to bottom: banner, categories, top-ups, popular, gift cards, FAQs, plus its SEO */
export default function Page() {
  return <HomePageManager />;
}
