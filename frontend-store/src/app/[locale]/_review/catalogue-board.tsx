"use client"

import * as React from "react"
import { useLocale } from "next-intl"

import { CategoryCard } from "@/components/features/catalogue/category-card"
import { ProductCard, ProductCardSkeleton } from "@/components/features/catalogue/product-card"
import { KindTag, PlatformTag, RegionList, RegionMark, RegionTag } from "@/components/features/catalogue/region"
import type { Artwork, CatalogueCategory, CatalogueProduct } from "@/components/features/types"

/*
 * Review board for the components kept so far. Simulated data only: nothing here is a real price, product or offer,
 * and nothing is sent anywhere. Shown only while indexing is off (allowIndexing).
 */
const art = (src: string, w: number, h: number, alt = ""): Artwork => ({ src, alt, width: w, height: h })

function data(locale: string) {
  const a = locale === "ar"
  const regions = { US: { code: "US", name: a ? "الولايات المتحدة" : "United States" }, EG: { code: "EG", name: a ? "مصر" : "Egypt" }, SA: { code: "SA", name: a ? "السعودية" : "Saudi Arabia" }, AE: { code: "AE", name: a ? "الإمارات" : "UAE" }, GLB: { code: "GLB", name: a ? "عالمي" : "Global" } }
  const p = (o: Partial<CatalogueProduct> & Pick<CatalogueProduct, "id" | "kind" | "name" | "art">): CatalogueProduct => ({ slug: o.id, href: `/products/${o.id}`, regions: [regions.GLB], fromPrice: 100, packageCount: 6, ...o })
  const products: CatalogueProduct[] = [
    p({ id: "pubg", kind: "TOPUP", name: "PUBG Mobile", art: art("/review/topup/pubg-mobile.webp", 465, 620), fromPrice: 45, compareAtPrice: 50, unitLabel: "UC" }),
    p({ id: "ff", kind: "TOPUP", name: "Free Fire", art: art("/review/topup/free-fire.webp", 600, 800), fromPrice: 30, promo: "bestseller", unitLabel: a ? "جواهر" : "Diamonds" }),
    p({ id: "apple", kind: "GIFT_CARD", name: a ? "بطاقة آبل" : "Apple Gift Card", art: art("/review/gift/apple.webp", 1059, 1485), fromPrice: 520, regions: [regions.US], faceValue: { min: 10, max: 100, currency: "USD" }, promo: "new" }),
    p({ id: "psn", kind: "GIFT_CARD", name: "PlayStation Store", art: art("/review/gift/playstation.webp", 1059, 1486), fromPrice: null, regions: [regions.US, regions.SA, regions.AE], faceValue: { min: 10, max: 50, currency: "USD" } }),
    p({ id: "steam", kind: "GIFT_CARD", name: "Steam Wallet", art: art("/review/gift/steam.webp", 1059, 1486), fromPrice: 260, packageCount: 1, regions: [regions.US], faceValue: { min: 5, max: 5, currency: "USD" } }),
    p({ id: "marvel", kind: "TOPUP", name: "Marvel Rivals", art: null, fromPrice: 75 }),
  ]
  const categories: CatalogueCategory[] = ["battle-royale", "shooters", "moba", "strategy", "casual", "survival"].map((s, i) => ({
    slug: s,
    name: a ? ["باتل رويال", "ألعاب التصويب", "موبا", "استراتيجية", "ألعاب خفيفة", "نجاة"][i] : ["Battle royale", "Shooters", "MOBA", "Strategy", "Casual", "Survival"][i],
    href: `/categories/${s}`,
    art: art(`/review/category/${s}.webp`, 1080, 1350),
    productCount: [12, 8, 1, 4, 0, 3][i],
  }))
  return { products, categories, regions }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-line-subtle pt-6">
      <h2 className="font-heading text-[18px] font-bold text-fg-muted">{title}</h2>
      {children}
    </section>
  )
}
const cards = "grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 lg:grid-cols-6"

export function CatalogueBoard() {
  const locale = useLocale()
  const a = locale === "ar"
  const { products, categories, regions } = data(locale)

  return (
    <div className="mx-auto flex w-full max-w-(--container-page) flex-col gap-8 px-4 pt-6 pb-16 sm:px-6">
      <p className="rounded-[12px] bg-warning-subtle px-4 py-3 text-[14px] text-warning-text">{a ? "لوحة مراجعة: بيانات تجريبية فقط، لا أسعار ولا منتجات حقيقية." : "Review board: simulated data only, no real prices or products."}</p>

      <Section title="ProductCard">
        <div className={cards}>
          {products.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 200px, 45vw" />)}
          <ProductCardSkeleton />
        </div>
      </Section>

      <Section title="CategoryCard · editorial / framed">
        {(["editorial", "framed"] as const).map((v) => (
          <div key={v} className={cards}>
            {categories.map((c) => <CategoryCard key={c.slug} category={c} variant={v} showCount />)}
          </div>
        ))}
      </Section>

      <Section title="Region, kind and platform tags">
        <div className="flex flex-wrap items-center gap-3">
          {["EG", "US", "SA", "AE", "TR", "EU", "GB", "GLB", "XX"].map((c) => <RegionMark key={c} code={c} className="h-[18px] w-6" />)}
          <RegionTag region={regions.EG} />
          <RegionTag region={regions.US} size="md" codeOnly />
          <RegionList regions={[regions.US, regions.SA, regions.AE, regions.EG]} />
          <RegionList regions={[regions.US, regions.SA]} variant="summary" />
          <KindTag kind="TOPUP" />
          <KindTag kind="GIFT_CARD" size="md" />
          <PlatformTag>PC</PlatformTag>
        </div>
      </Section>
    </div>
  )
}
