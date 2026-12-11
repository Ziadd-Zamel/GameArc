import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import UiKit from "./_components/ui-kit";

export const metadata: Metadata = {
  title: "UI Kit",
  robots: { index: false, follow: false },
};

/** Open review page: every colour, font and component the app uses, rendered from the real code. */
export default async function UiKitPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <UiKit locale={locale} />;
}
