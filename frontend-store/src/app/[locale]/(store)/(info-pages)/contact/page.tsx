import { setRequestLocale } from "next-intl/server";

import { getInfoPageMetadata } from "@/lib/meta/get-info-page-metadata";

import ContactPage from "./_components/contact-page";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return getInfoPageMetadata("contact", locale);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ContactPage />;
}
