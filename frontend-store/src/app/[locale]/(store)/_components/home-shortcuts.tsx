import { getTranslations } from "next-intl/server"

import { Rail } from "@/components/features/catalogue/rail"
import { Shortcut } from "@/components/features/catalogue/shortcut"
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product"

/*
 * Home: game shortcuts right under the hero, so the first phone screen already shows games to tap. The home page's
 * products, each once (popular first), as the approved Shortcut circles in one row that swipes sideways (arrows from
 * md when it overflows). Hidden when there are no products.
 */
const MAX = 14

export default async function HomeShortcuts({ home, locale }: { home: StoreHome; locale: string }) {
  // Translation
  const t = await getTranslations("Store.home.shortcuts")

  // Each product once, popular first
  const seen = new Set<string>()
  const items = [...home.popular, ...home.topups, ...home.giftCards]
    .filter((p) => (seen.has(p.slug) ? false : (seen.add(p.slug), true)))
    .slice(0, MAX)
    .map((p) => {
      const c = toCatalogueProduct(p, locale)
      return { id: c.id, name: c.name, href: c.href, art: c.art }
    })
  if (!items.length) return null

  return (
    <section aria-label={t("label")} className="container-page pt-6 pb-1 sm:pt-8">
      <Rail label={t("label")} itemClassName="w-auto" className="pt-2.5">
        {items.map((item, i) => (
          <Shortcut key={item.id} item={item} priority={i < 5} />
        ))}
      </Rail>
    </section>
  )
}
