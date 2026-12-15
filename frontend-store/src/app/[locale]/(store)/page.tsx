import type { Metadata } from "next"
import { FlameIcon } from "lucide-react"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { getStoreHome } from "@/lib/api/home.api"
import { absoluteUrl, hreflangLanguages } from "@/lib/meta/seo-host"
import { sampleHome } from "@/lib/dev/sample-data"
import catchError from "@/lib/utils/catch-error"
import { pick } from "@/lib/utils/localize"

import HomeAbout from "./_components/home-about"
import HomeCategories from "./_components/home-categories"
import HomeFaq from "./_components/home-faq"
import HomeHero from "./_components/home-hero"
import HomeHow from "./_components/home-how"
import HomeProducts from "./_components/home-products"
import HomeShortcuts from "./_components/home-shortcuts"

/*
 * Home (GET /store/home), top to bottom:
 *  hero banners → game shortcuts → categories → game top-ups → most popular (the special dark band, a top-ten chart) →
 *  gift cards → how it works (steps, four points, ways to pay) → common questions → about GameArc.
 * Each section hides itself when the dashboard has nothing for it. Title and description come from the dashboard's
 * home SEO fields, else the store-wide defaults.
 */
type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const result = await getStoreHome()
  const seo = result.ok ? result.data.seo : null
  const title = seo ? pick(locale, seo.metaTitleEn, seo.metaTitleAr) : ""
  const description = seo ? pick(locale, seo.metaDescriptionEn, seo.metaDescriptionAr) : ""
  return {
    ...(title ? { title: { absolute: title } } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: absoluteUrl(locale), languages: hreflangLanguages() },
  }
}

export default async function Home({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)

  // Translation
  const t = await getTranslations("Store.home")

  // Home data; each section shows only what the dashboard has
  const [data] = await catchError(() => getStoreHome())
  // Local design work only: sample items fill short lists (never in production)
  const home = data ? sampleHome(data) : null

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {home ? (
        <>
          <HomeHero home={home} locale={locale} />
          <HomeShortcuts home={home} locale={locale} />
          <HomeCategories home={home} locale={locale} />
          <HomeProducts
            id="home-topups"
            title={t("topups.title")}
            subtitle={t("topups.subtitle")}
            products={home.topups}
            locale={locale}
            viewAll="/shop?kind=TOPUP"
            priority
          />
          <HomeProducts
            id="home-popular"
            variant="special"
            kicker={t("popular.kicker")}
            icon={<FlameIcon aria-hidden />}
            title={t("popular.title")}
            subtitle={t("popular.subtitle")}
            products={home.popular}
            locale={locale}
            viewAll="/shop"
            ranked
          />
          <HomeProducts
            id="home-gift-cards"
            title={t("giftCards.title")}
            subtitle={t("giftCards.subtitle")}
            products={home.giftCards}
            locale={locale}
            viewAll="/shop?kind=GIFT_CARD"
          />
          <HomeHow />
          <HomeFaq faqs={home.faqs} locale={locale} />
          <HomeAbout seo={home.seo} locale={locale} />
        </>
      ) : null}
    </div>
  )
}
