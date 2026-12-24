import type { Metadata } from "next";
import { ChevronLeftIcon } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import HomeFaq from "../../_components/home-faq";
import ReloadPage from "@/components/features/catalogue/reload-page";
import TitleBand from "@/components/features/layout/title-band";
import { Link } from "@/i18n/navigation";
import { getStoreHome } from "@/lib/api/home.api";
import { getPublicSettings } from "@/lib/api/settings.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import catchError from "@/lib/utils/catch-error";

/*
 * /faq: the store's common questions (the dashboard's, the same as on the home page) with the support card, and the
 * policies their answers come from. No questions: a 404.
 */
type Props = { params: Promise<{ locale: string }> };
const POLICIES: StorePageKey[] = ["delivery", "refund", "terms", "privacy"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.faqPage" });
  return getCatalogueMetadata({
    locale,
    path: "faq",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Store.faqPage");
  const tf = await getTranslations("Store.footer");
  const [[home, error], settings] = await Promise.all([
    catchError(() => getStoreHome()),
    getPublicSettings(),
  ]);
  // A build runs without the API: ReloadPage then brings the questions in (see the home page)
  if (error && process.env.NEXT_PHASE !== "phase-production-build") throw error;
  if (home && !home.faqs.length) notFound();
  const pages = settings.ok ? settings.data.pages : [];

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <TitleBand crumbs={[]} title={tf("faq")}>
        <p className="max-w-[40rem] text-[15px] leading-7 text-fg-muted">{t("text")}</p>
      </TitleBand>
      {home ? <HomeFaq faqs={home.faqs} locale={locale} heading={false} /> : <ReloadPage />}
      <nav aria-label={t("policies")} className="container-page flex flex-col gap-3 pb-10 lg:pb-14">
        <h2 className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">{t("policies")}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {POLICIES.filter((k) => pages.includes(k)).map((k) => (
            <li key={k}>
              <Link
                href={`/${k}`}
                className="flex h-14 items-center justify-between rounded-[16px] bg-surface px-4 text-[15px] font-bold text-fg-strong no-underline ring-1 ring-line-subtle outline-none transition-colors hover:bg-hover focus-visible:ring-2 focus-visible:ring-focus-ring dark:bg-raised"
              >
                {tf(`pages.${k}`)}
                <ChevronLeftIcon aria-hidden className="size-4 text-fg-muted ltr:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
