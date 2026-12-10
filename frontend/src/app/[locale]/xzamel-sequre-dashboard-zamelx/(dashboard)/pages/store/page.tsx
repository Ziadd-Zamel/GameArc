import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import StorePageManager from "./_components/store-page-manager";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StoreSeo");
  return { title: t("title") };
}

export default function Page() {
  return <StorePageManager />;
}
