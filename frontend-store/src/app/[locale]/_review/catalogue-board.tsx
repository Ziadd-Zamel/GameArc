"use client"

import * as React from "react"
import { CreditCardIcon, HeadsetIcon, ShieldCheckIcon, UserRoundCheckIcon, ZapIcon } from "lucide-react"
import { useLocale } from "next-intl"

import { CATEGORY_CARD_VARIANTS, CategoryCard, CategoryGrid, CategoryRow } from "@/components/features/catalogue/category-card"
import { ProductCard, ProductCardSkeleton } from "@/components/features/catalogue/product-card"
import { ProductRow, ProductRowList } from "@/components/features/catalogue/product-row"
import { KindTag, PlatformTag, RegionList, RegionMark, RegionTag } from "@/components/features/catalogue/region"
import { StoreHeader } from "@/components/features/layout/store-header"
import { About, Faq, GameInfo, HowTo, ProductInfo, ProductInfoSummary } from "@/components/features/product/content"
import { GiftCardOptions, type GiftDenomination, type RegionOption } from "@/components/features/product/gift-card-options"
import { PackageOptions, PackageOptionsSkeleton, type PackageGroup } from "@/components/features/product/package-options"
import { Banner, ProductHeader } from "@/components/features/product/product-header"
import { BenefitCollection, BonusLine, CompatibilityNote, DeliveryLine, InfoBlock, PurchaseNotice, RequirementLine } from "@/components/features/product/notes"
import type { Artwork, CatalogueCategory, CatalogueProduct, PackageOption } from "@/components/features/types"

/*
 * Review board for the catalogue and product page components. Simulated data only: nothing here is a real price,
 * product, offer or instruction, and nothing is sent anywhere. Shown only while indexing is off (allowIndexing).
 */
const art = (src: string, w: number, h: number, alt = ""): Artwork => ({ src, alt, width: w, height: h })
const ar = (locale: string) => locale === "ar"

function data(locale: string) {
  const a = ar(locale)
  const regions = { US: { code: "US", name: a ? "الولايات المتحدة" : "United States" }, EG: { code: "EG", name: a ? "مصر" : "Egypt" }, SA: { code: "SA", name: a ? "السعودية" : "Saudi Arabia" }, AE: { code: "AE", name: a ? "الإمارات" : "UAE" }, GLB: { code: "GLB", name: a ? "عالمي" : "Global" } }
  const p = (o: Partial<CatalogueProduct> & Pick<CatalogueProduct, "id" | "kind" | "name" | "art">): CatalogueProduct => ({ slug: o.id, href: `/products/${o.id}`, regions: [regions.GLB], fromPrice: 100, packageCount: 6, ...o })
  const products: CatalogueProduct[] = [
    p({ id: "pubg", kind: "TOPUP", name: "PUBG Mobile", art: art("/review/topup/pubg-mobile.webp", 465, 620), fromPrice: 45, compareAtPrice: 50, unitLabel: "UC", category: { slug: "br", name: a ? "باتل رويال" : "Battle royale" } }),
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
    description: a ? "وصف تجريبي للتصنيف لأغراض المراجعة فقط." : "A sample category description, for review only.",
  }))
  const gem = art("/review/currency/gem.webp", 238, 320)
  const pk = (id: string, units: number | null, price: number, extra: Partial<PackageOption> = {}): PackageOption => ({ id, name: units ? `${units} UC` : id, units, unit: "UC", price, inStock: true, ...extra })
  const groups: PackageGroup[] = [
    { id: "uc", title: a ? "باقات الشدات" : "UC packs", options: [pk("60", 60, 45), pk("325", 325, 230, { bonusUnits: 25, badge: "POPULAR" }), pk("660", 660, 450, { bonusUnits: 60, bestValue: true }), pk("1800", 1800, 1150, { compareAtPrice: 1250 }), pk("3850", 3850, 2300, { inStock: false }), pk("8100", 8100, 4600, { unavailable: true })] },
    { id: "prime", title: "Prime", options: [pk(a ? "برايم · شهر" : "Prime · 1 month", null, 60, { duration: a ? "شهر واحد" : "1 month" }), pk(a ? "برايم بلس · شهر" : "Prime Plus · 1 month", null, 480, { duration: a ? "شهر واحد" : "1 month", badge: "HOT" })] },
  ]
  const regionOptions: RegionOption[] = [
    { code: "US", name: regions.US.name, currency: "USD", available: true },
    { code: "SA", name: regions.SA.name, currency: "SAR", available: true },
    { code: "AE", name: regions.AE.name, currency: "AED", available: false },
  ]
  const d = (id: string, face: number, price: number, extra: Partial<GiftDenomination> = {}): GiftDenomination => ({ id, face, price, inStock: true, ...extra })
  const amounts = {
    US: { currency: "USD", options: [d("10", 10, 520), d("20", 20, 1040, { art: art("/review/gift/amounts/playstation-20-usd-us.webp", 1000, 1400), badge: "POPULAR" }), d("50", 50, 2600), d("100", 100, 5200, { inStock: false })] },
    SA: { currency: "SAR", options: [d("50", 50, 680), d("100", 100, 1360, { unavailable: true })] },
  }
  return { products, categories, groups, gem, regionOptions, amounts, regions }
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
  const a = ar(locale)
  const { products, categories, groups, gem, regionOptions, amounts, regions } = data(locale)
  const [pkg, setPkg] = React.useState<string>()
  const gifts = products.filter((p) => p.kind === "GIFT_CARD")
  const topups = products.filter((p) => p.kind === "TOPUP")
  const steps = a ? ["خطوة تجريبية أولى.", "خطوة تجريبية ثانية.", "خطوة تجريبية ثالثة."] : ["Sample step one.", "Sample step two.", "Sample step three."]
  const faqs = [
    { q: a ? "سؤال تجريبي أول؟" : "Sample question one?", a: a ? "إجابة تجريبية للمراجعة فقط." : "A sample answer, for review only." },
    { q: a ? "سؤال تجريبي ثانٍ؟" : "Sample question two?", a: a ? "إجابة تجريبية أخرى." : "Another sample answer." },
  ]
  const about = a ? "فقرة تعريفية تجريبية عن اللعبة لأغراض المراجعة فقط، لا تمثل وصفًا حقيقيًا.\n\nفقرة ثانية تجريبية تظهر بعد الضغط على «اقرأ المزيد»، وتكمل النص لتتجاوز حد الطي المحدد لهذا المكوّن في صفحة المنتج." : "A sample introduction to the game, for review only; it is not a real description.\n\nA second sample paragraph that appears after Read more, to go past the fold limit that this component uses on the product page."

  return (
    <div className="flex flex-col gap-8 pb-16">
      <StoreHeader nav={[{ label: a ? "الرئيسية" : "Home", href: "/", current: true }, { label: a ? "المتجر" : "Store", href: "/products" }, { label: a ? "التصنيفات" : "Categories", href: "/categories" }]} />
      <div className="mx-auto flex w-full max-w-(--container-page) flex-col gap-8 px-4 sm:px-6">
        <p className="rounded-[12px] bg-warning-subtle px-4 py-3 text-[14px] text-warning-text">{a ? "لوحة مراجعة: بيانات تجريبية فقط، لا أسعار ولا منتجات حقيقية." : "Review board: simulated data only, no real prices or products."}</p>

        <Section title="ProductCard · floating (default)">
          <div className={cards}>
            {products.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 200px, 45vw" />)}
            <ProductCardSkeleton />
          </div>
        </Section>
        <Section title="ProductCard · gift: footer / inset / minimal">
          {(["footer", "inset", "minimal"] as const).map((v) => (
            <div key={v} className={cards}>
              {gifts.map((p) => <ProductCard key={p.id} product={p} variant={v} sizes="200px" favorite />)}
              <ProductCardSkeleton ratio="5/7" variant={v} />
            </div>
          ))}
        </Section>
        <Section title="ProductCard · top-up: clean / cta / panel">
          {(["clean", "cta", "panel"] as const).map((v) => (
            <div key={v} className={cards}>
              {topups.map((p) => <ProductCard key={p.id} product={p} variant={v} sizes="200px" favorite />)}
              <ProductCard product={topups[0]} variant={v} sizes="200px" availability="out" />
            </div>
          ))}
        </Section>
        <Section title="ProductCard · featured / mini">
          <ProductCard product={products[0]} variant="featured" sizes="240px" description={a ? "وصف قصير تجريبي." : "A short sample description."} cta={a ? "اشحن الآن" : "Top up"} />
          <div className="flex gap-3 overflow-x-auto">{products.map((p) => <ProductCard key={p.id} product={p} variant="mini" sizes="96px" />)}</div>
        </Section>

        <Section title="ProductRow · search / dense / compact / horizontal / recommended / wishlist">
          <div className="grid gap-6 lg:grid-cols-2">
            <ProductRowList>{products.slice(0, 4).map((p) => <ProductRow key={p.id} product={p} query={a ? "بطا" : "app"} />)}</ProductRowList>
            <ul className="flex flex-col">{products.slice(0, 3).map((p) => <ProductRow key={p.id} product={p} variant="dense" query="pu" />)}</ul>
            {(["compact", "horizontal", "recommended", "wishlist"] as const).map((v) => (
              <div key={v} className="flex flex-col gap-2">
                {products.slice(0, 2).map((p) => <ProductRow key={p.id} product={p} variant={v} favorite />)}
              </div>
            ))}
          </div>
        </Section>

        <Section title="CategoryGrid · plate / editorial / spotlight">
          <CategoryGrid categories={categories} showCount />
          <CategoryGrid categories={categories} variant="editorial" showCount />
          <CategoryGrid categories={categories.slice(0, 5)} variant="spotlight" showCount />
        </Section>
        <Section title="CategoryCard · other looks, CategoryRow">
          <div className={cards}>
            {CATEGORY_CARD_VARIANTS.filter((v) => !["plate", "editorial", "spotlight", "featured"].includes(v)).map((v) => (
              <CategoryCard key={v} category={categories[1]} variant={v} showCount icon={<ZapIcon />} />
            ))}
          </div>
          <CategoryCard category={categories[0]} variant="featured" cta={a ? "تصفح التصنيف" : "Browse category"} />
          <div className="max-w-sm">{categories.slice(0, 3).map((c, i) => <CategoryRow key={c.slug} category={c} showCount current={i === 0} />)}</div>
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

        <Section title="ProductHeader · banner / plain, Banner">
          <ProductHeader
            kind="TOPUP"
            name="PUBG Mobile"
            art={products[0].art}
            banner={art("/review/banner/pubg-mobile.jpg", 1920, 600)}
            crumbs={[{ label: a ? "الرئيسية" : "Home", href: "/" }, { label: a ? "باتل رويال" : "Battle royale", href: "/categories/battle-royale" }, { label: "PUBG Mobile" }]}
            crumbsLabel={a ? "مسار الصفحة" : "Breadcrumb"}
            crumbsMore={a ? "عرض المسار كاملًا" : "Show full path"}
            category={{ name: a ? "باتل رويال" : "Battle royale", href: "/categories/battle-royale" }}
            regions={[regions.GLB]}
            lead={a ? "سطر تعريفي تجريبي." : "A sample lead line."}
            note={a ? "ملاحظة منطقة تجريبية." : "A sample region note."}
          />
          <ProductHeader
            kind="GIFT_CARD"
            name={a ? "بطاقة آبل" : "Apple Gift Card"}
            art={products[2].art}
            crumbs={[{ label: a ? "الرئيسية" : "Home", href: "/" }, { label: a ? "بطاقات الهدايا" : "Gift cards", href: "/gift-cards" }, { label: a ? "بطاقة آبل" : "Apple Gift Card" }]}
            crumbsLabel={a ? "مسار الصفحة" : "Breadcrumb"}
            crumbsMore={a ? "عرض المسار كاملًا" : "Show full path"}
            regions={[regions.US]}
          />
          <Banner art={art("/review/banner/free-fire.webp", 1920, 600, "Free Fire")} />
        </Section>

        <Section title="PackageOptions · card / amount / amount-row / tile / row / chip">
          <PackageOptions label={a ? "اختر الباقة" : "Choose a package"} packages={groups[0].options} currencyArt={{ small: gem, medium: gem, large: gem }} value={pkg} onValueChange={setPkg} />
          <PackageOptions label="" variant="card" packages={groups[1].options} loading />
          <PackageOptions label="" variant="amount" groups={groups} value={pkg} onValueChange={setPkg} wide />
          <PackageOptions label="" variant="amount-row" groups={groups} value={pkg} onValueChange={setPkg} />
          {(["tile", "row", "chip"] as const).map((v) => (
            <React.Fragment key={v}>
              <PackageOptions label={v} variant={v} groups={groups} value={pkg} onValueChange={setPkg} />
              <PackageOptionsSkeleton variant={v} count={v === "row" ? 2 : 4} />
            </React.Fragment>
          ))}
        </Section>

        <Section title="GiftCardOptions (RegionSelect + GiftDenominationCards)">
          <GiftCardOptions brand="PlayStation" regions={regionOptions} amounts={amounts} defaultRegion="US" amountLabel={a ? "اختر الفئة" : "Choose an amount"} note={a ? "يجب أن تطابق منطقة البطاقة منطقة حسابك." : "The card's region must match your account's region."} />
          <GiftCardOptions brand="Apple" regions={regionOptions.slice(0, 1)} amounts={amounts} amountLabel={a ? "اختر الفئة" : "Choose an amount"} />
        </Section>

        <Section title="Notes and info blocks">
          <div className="flex flex-col items-start gap-3">
            <DeliveryLine kind="TOPUP" />
            <DeliveryLine kind="GIFT_CARD" compact />
            <BonusLine units={60} unit="UC" />
            <RequirementLine>{a ? "يحتاج رقم اللاعب" : "Needs Player ID"}</RequirementLine>
            <CompatibilityNote>{a ? "ملاحظة توافق تجريبية." : "A sample compatibility note."}</CompatibilityNote>
            <CompatibilityNote tone="warning">{a ? "تحذير توافق تجريبي." : "A sample compatibility warning."}</CompatibilityNote>
            <PurchaseNotice title={a ? "راجع رقم اللاعب" : "Check your Player ID"}>{a ? "نص تنبيه تجريبي." : "Sample notice text."}</PurchaseNotice>
            <PurchaseNotice tone="info">{a ? "نص معلومة تجريبي." : "Sample information text."}</PurchaseNotice>
          </div>
          <BenefitCollection
            label={a ? "مزايا" : "Benefits"}
            benefits={[
              { id: "1", icon: <UserRoundCheckIcon />, title: a ? "برقم اللاعب" : "By Player ID", text: a ? "نص تجريبي." : "Sample text." },
              { id: "2", icon: <ShieldCheckIcon />, title: a ? "بدون كلمة مرور" : "No password", text: a ? "نص تجريبي." : "Sample text." },
              { id: "3", icon: <CreditCardIcon />, title: a ? "طرق دفع" : "Payment methods", text: a ? "نص تجريبي." : "Sample text." },
              { id: "4", icon: <HeadsetIcon />, title: a ? "الدعم" : "Support", text: a ? "نص تجريبي." : "Sample text." },
            ]}
          />
          <BenefitCollection compact label="" benefits={[{ id: "1", icon: <UserRoundCheckIcon />, title: a ? "برقم اللاعب" : "By Player ID" }, { id: "2", icon: <ShieldCheckIcon />, title: a ? "بدون كلمة مرور" : "No password" }]} />
          <InfoBlock icon={<HeadsetIcon />} title={a ? "الدعم" : "Support"} links={[{ href: "/help", label: a ? "مركز المساعدة" : "Help centre" }]}>
            {a ? "نص معلومات تجريبي." : "Sample information text."}
          </InfoBlock>
        </Section>

        <Section title="Content · ProductInfo tabs / stacked, About, HowTo, Faq, summaries">
          <ProductInfo about={about} steps={steps} faqs={faqs} />
          <ProductInfo about={about} steps={steps} faqs={faqs} layout="stacked" />
          <About text={about} variant="rich" />
          <About text={a ? "سطر تعريفي قصير تجريبي." : "A short sample intro line."} variant="intro" />
          <div className="grid gap-6 md:grid-cols-2">
            <HowTo steps={steps} variant="list" title={a ? "قائمة" : "List"} />
            <HowTo steps={steps} variant="timeline" title={a ? "خط زمني" : "Timeline"} />
          </div>
          <Faq faqs={faqs} variant="compact" />
          <ProductInfoSummary
            title={a ? "معلومات المنتج" : "Product information"}
            rows={[
              { key: a ? "النوع" : "Type", value: <KindTag kind="TOPUP" /> },
              { key: a ? "المنطقة" : "Region", value: <RegionList regions={[regions.GLB]} variant="summary" /> },
            ]}
          />
          <GameInfo title="PUBG Mobile" facts={[{ key: a ? "النوع" : "Genre", value: a ? "باتل رويال" : "Battle royale" }, { key: a ? "المنصة" : "Platform", value: a ? "موبايل" : "Mobile" }]} />
        </Section>
      </div>
    </div>
  )
}
