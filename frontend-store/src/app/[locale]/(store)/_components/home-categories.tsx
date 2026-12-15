import { ChevronLeftIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { CategoryCard } from "@/components/features/catalogue/category-card"
import { Rail } from "@/components/features/catalogue/rail"
import { toCatalogueCategory } from "@/components/features/catalogue/to-catalogue-category"
import { buttonVariants } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import { pick } from "@/lib/utils/localize"

/*
 * Home: the categories right under the hero. Each category is its artwork and name on the page (CategoryCard
 * "editorial": no box around it), its product count, and the names of some games inside it (from the products the
 * home page already has), in one row that scrolls sideways.
 *  - Phones: the title and "View all" on one row (the line under the title from sm).
 *  - Compact tiles: about two and a half in view on phones (the next one peeking in), six on wide screens, with the
 *    arrows beside "View all" when the row overflows.
 * Hidden when the store has no categories with products yet.
 */
const MAX_GAMES = 2

export default async function HomeCategories({ home, locale }: { home: StoreHome; locale: string }) {
  // Translation
  const t = await getTranslations("Store.home.categories")
  const ts = await getTranslations("Store")

  // Categories that have products, in the dashboard's order
  const categories = home.categories.filter((c) => c.productCount > 0)
  if (!categories.length) return null

  // Some games in each category: the home page's products, each once, grouped by category
  const games = new Map<string, string[]>()
  const seen = new Set<string>()
  for (const p of [...home.popular, ...home.topups, ...home.giftCards]) {
    if (seen.has(p.slug)) continue
    seen.add(p.slug)
    const list = games.get(p.category.slug) ?? []
    if (list.length < MAX_GAMES) list.push(pick(locale, p.nameEn, p.nameAr))
    games.set(p.category.slug, list)
  }

  const items = categories.map((c) => toCatalogueCategory(c, locale))

  const viewAll = (
    <Link href="/categories" className={buttonVariants({ variant: "link" })}>
      {ts("viewAll")}
      <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
    </Link>
  )

  return (
    <section aria-label={t("title")} className="container-page flex flex-col gap-4 py-7 sm:gap-5 sm:py-9 lg:py-11">
      <Rail
        label={t("title")}
        itemClassName="w-[40%] sm:w-[24%] md:w-[19%] lg:w-[calc((100%-5*1.25rem)/6)]"
        heading={{ title: t("title"), subtitle: <span className="max-sm:hidden">{t("subtitle")}</span>, action: viewAll }}
      >
        {items.map((category, i) => (
          <CategoryCard
            key={category.slug}
            category={category}
            showCount
            games={games.get(category.slug)}
            sizes="(min-width: 1024px) 190px, (min-width: 768px) 19vw, (min-width: 640px) 24vw, 36vw"
            priority={i < 3}
          />
        ))}
      </Rail>
    </section>
  )
}
