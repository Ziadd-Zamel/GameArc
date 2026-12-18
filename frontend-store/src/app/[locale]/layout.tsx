import type { Metadata } from "next";
import { cn } from "cn";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import QueryProvider from "@/components/providers/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { storeUrl } from "@/config/site";
import { isRtl, routing } from "@/i18n/routing";
import { Direction } from "radix-ui";
import { fontVariables } from "@/lib/fonts";
import { OG_IMAGE } from "@/lib/meta/get-info-page-metadata";
import { ogLocale } from "@/lib/meta/seo-host";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  // Store-wide defaults; each page adds its own canonical, hreflang and texts
  return {
    metadataBase: new URL(storeUrl),
    applicationName: "GameArc",
    title: { default: t("title"), template: "%s · GameArc" },
    description: t("description"),
    icons: { icon: "/brand/favicon.png", apple: "/brand/favicon.png" },
    openGraph: {
      type: "website",
      siteName: "GameArc",
      locale: ogLocale(locale),
      images: [{ ...OG_IMAGE, alt: "GameArc" }],
    },
    twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
    formatDetection: { telephone: false, email: false, address: false },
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
  // The light/dark choice (ThemeSwitch) lives in a cookie, so the server renders the right theme on every load
  const dark = (await cookies()).get("theme")?.value === "dark";
  const t = await getTranslations("Store.toaster");

  return (
    <html lang={locale} dir={isRtl(locale) ? "rtl" : "ltr"} className={cn(fontVariables, dark && "dark")}>
      <body className="flex min-h-screen flex-col bg-page font-sans">
        <Direction.DirectionProvider dir={isRtl(locale) ? "rtl" : "ltr"}>
          <NextIntlClientProvider>
            <QueryProvider>{children}</QueryProvider>
            {/* One toast area for the whole store, kept across page changes (a toast can follow a redirect) */}
            <Toaster dir={isRtl(locale) ? "rtl" : "ltr"} closeLabel={t("close")} label={t("label")} />
          </NextIntlClientProvider>
        </Direction.DirectionProvider>
      </body>
    </html>
  );
}
