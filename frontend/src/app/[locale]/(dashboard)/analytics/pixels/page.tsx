import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PixelsPage from "./_components/pixels-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Analytics");
  return { title: t("pixels_title") };
}

export default function Page() {
  return <PixelsPage />;
}
