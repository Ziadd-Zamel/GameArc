import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import QueryProvider from "@/components/providers/query-provider";
import { allowIndexing } from "@/config/site";
import { isRtl, routing } from "@/i18n/routing";
import { Direction } from "radix-ui";
import { displayFont, sansFont } from "@/lib/fonts";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: { default: t("title"), template: "%s · GameArc" },
    description: t("description"),
    icons: { icon: "/brand/favicon.png" },
    robots: allowIndexing ? undefined : { index: false, follow: false },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRtl(locale) ? "rtl" : "ltr"} className={cn(sansFont.variable, displayFont.variable)}>
      <body className="min-h-screen font-sans">
        <Direction.DirectionProvider dir={isRtl(locale) ? "rtl" : "ltr"}>
          <NextIntlClientProvider>
            <QueryProvider>{children}</QueryProvider>
          </NextIntlClientProvider>
        </Direction.DirectionProvider>
      </body>
    </html>
  );
}
