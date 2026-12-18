import { setRequestLocale } from "next-intl/server";

import { getInfoPageMetadata } from "@/lib/meta/get-info-page-metadata";

import InfoPage from "../_components/info-page";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return getInfoPageMetadata("delivery", locale);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <InfoPage pageKey="delivery" />;
}
