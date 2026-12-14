"use client";

import {
  Headphones,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  Wallet,
  Zap,
} from "lucide-react";
import { useState } from "react";
import {
  AccountSelector,
  AccountSummary,
  GameAccountInfo,
  SavedAccountCard,
  SavedAccountRow,
  type GameAccount,
} from "@/components/commerce/account";
import { ArtFrame } from "@/components/commerce/art";
import {
  AnnouncementStrip,
  CampaignPair,
  CategoryBanner,
  CompactPromo,
  CountdownPanel,
  HeroBanner,
  HeroCarousel,
  PromoBanner,
  PromoTile,
} from "@/components/commerce/banner";
import {
  About,
  Faq,
  GameInfo,
  HowTo,
  ProductInfoSummary,
} from "@/components/commerce/content";
import {
  CategoryResult,
  FilterBar,
  PopularSearch,
  RecentSearch,
  SearchResultList,
  SuggestionItem,
  SuggestionPanel,
} from "@/components/commerce/search";
import {
  BenefitCollection,
  InfoBlock,
  PurchaseNotice,
  type Benefit,
} from "@/components/commerce/info";
import {
  AvailabilityTag,
  BonusLine,
  CompatibilityNote,
  DeliveryLine,
  KindTag,
  PlatformTag,
  RegionList,
  RegionTag,
  RequirementLine,
} from "@/components/commerce/meta";
import {
  DeliveryInfo,
  GiftCode,
  OrderCard,
  OrderInfo,
  OrderProgress,
  OrderRow,
  OrderStatusTag,
  PaymentStatus,
  type OrderSummaryData,
} from "@/components/commerce/order";
import {
  CompactPaymentOptions,
  PaymentAmount,
  PaymentInstructions,
  PaymentRow,
  PaymentSelector,
  PaymentStrip,
} from "@/components/commerce/payment";
import {
  Amount,
  DiscountTag,
  FaceValue,
  Price,
  PriceLoading,
  PriceRange,
  PriceUnavailable,
  SummaryList,
  SummaryRow,
} from "@/components/commerce/price";
import {
  BuyBar,
  CheckoutSummary,
  PurchaseAction,
  PurchaseSummary,
  QuantityField,
  SelectedPackage,
  TotalsBlock,
} from "@/components/commerce/purchase";
import {
  CollectionGrid,
  Rail,
  RailSection,
  SectionHeader,
} from "@/components/commerce/section";
import { ProductCard } from "@/components/commerce/product-card";
import { CategoryCard } from "@/components/commerce/category-card";
import { ProductRow } from "@/components/commerce/product-row";
import { Button } from "@/components/ds/button";
import type { ShowcaseData } from "./data";
import { Block, grid2, grid3, Section, Tagged } from "./ui";

const RAIL_SIZES = "(min-width: 768px) 184px, 148px";

/* ------------------------------------------------ 7 · Prices and metadata ------------------------------------------------ */

export function PriceSection({ d }: { d: ShowcaseData }) {
  const { L, R } = d;
  return (
    <Section
      id="price"
      title={L("٧ · الأسعار والبيانات", "7 · Prices and metadata")}
      intro={L(
        "الأرقام لاتينية دائمًا، والعملة «ج.م» بعد الرقم بالعربية و«EGP» قبله بالإنجليزية، معزولة عن اتجاه النص.",
        "Latin digits always; “ج.م” after the number in Arabic and “EGP” before it in English, isolated from the text direction.",
      )}
    >
      <Block title={L("الأسعار", "Prices")}>
        <div className={grid3}>
          <Tagged name={L("الأحجام", "Sizes")}>
            <div className="flex flex-wrap items-baseline gap-4">
              <Amount value={55} size="xs" />
              <Amount value={555} size="sm" />
              <Amount value={1389} size="md" />
              <Amount value={10999} size="lg" />
              <Amount value={54999} size="xl" />
            </div>
          </Tagged>
          <Tagged
            name={L("«من» · سعر ثابت · كسور", "“From” · exact · decimals")}
          >
            <div className="flex flex-col gap-2">
              <Price amount={55} from />
              <Price amount={1350} />
              <Price amount={1389.5} />
            </div>
          </Tagged>
          <Tagged
            name={L("خصم حقيقي (سعر سابق)", "Real discount (compare-at)")}
          >
            <div className="flex flex-col gap-3">
              <Price amount={2499} was={2775} discount="percent" />
              <Price amount={2499} was={2775} discount="amount" stack />
              <span className="flex gap-2">
                <DiscountTag price={13} was={15} />
                <DiscountTag price={2499} was={2775} as="amount" size="md" />
              </span>
            </div>
          </Tagged>
          <Tagged
            name={L("القيمة الاسمية مقابل السعر", "Face value vs. price")}
          >
            <div className="flex flex-col gap-2">
              <span className="flex items-baseline gap-3">
                <FaceValue value={50} currency="USD" size="lg" />{" "}
                <Price amount={2560} />
              </span>
              <FaceValue value={10} max={100} currency="USD" />
              <PriceRange min={520} max={5100} />
            </div>
          </Tagged>
          <Tagged name={L("تحميل · غير متاح", "Loading · unavailable")}>
            <div className="flex flex-col gap-2">
              <PriceLoading />
              <PriceUnavailable />
            </div>
          </Tagged>
          <Tagged name={L("ملخص", "Summary")}>
            <SummaryList label={L("ملخص", "Summary")}>
              <SummaryRow
                label={L("660 شدة × 2", "660 UC × 2")}
                amount={1110}
              />
              <SummaryRow
                label={L("خصم", "Discount")}
                amount={110}
                kind="discount"
              />
              <SummaryRow
                label={L("الإجمالي", "Total")}
                amount={1000}
                kind="total"
              />
            </SummaryList>
          </Tagged>
        </div>
      </Block>
      <Block title={L("البيانات", "Metadata")}>
        <div className={grid3}>
          <Tagged name={L("المناطق", "Regions")}>
            <div className="flex flex-col items-start gap-2">
              <span className="flex flex-wrap gap-1">
                <RegionTag region={R("GLB")} />
                <RegionTag region={R("MENA")} />
                <RegionTag region={R("TR")} />
              </span>
              <RegionList
                regions={[R("GLB"), R("TR"), R("EU"), R("US")]}
                max={2}
              />
            </div>
          </Tagged>
          <Tagged
            name={L(
              "النوع · المنصة · التوفر",
              "Kind · platform · availability",
            )}
          >
            <div className="flex flex-wrap gap-2">
              <KindTag kind="TOPUP" />
              <KindTag kind="GIFT_CARD" />
              <PlatformTag>PlayStation</PlatformTag>
              <AvailabilityTag state="in-stock" />
              <AvailabilityTag state="out" />
              <AvailabilityTag state="unavailable" />
            </div>
          </Tagged>
          <Tagged name={L("أسطر المعلومات", "Info lines")}>
            <div className="flex flex-col gap-2">
              <DeliveryLine kind="TOPUP" />
              <DeliveryLine kind="GIFT_CARD" />
              <BonusLine text={L("+60 شدة هدية", "+60 UC bonus")} />
              <RequirementLine>
                {L("مطلوب: رقم اللاعب", "Needed: Player ID")}
              </RequirementLine>
            </div>
          </Tagged>
          <Tagged
            name={L("ملاحظات التوافق", "Compatibility notes")}
            className="md:col-span-2 xl:col-span-3"
          >
            <div className="flex flex-col gap-2">
              <CompatibilityNote>{d.content.regionNote}</CompatibilityNote>
              <CompatibilityNote tone="warning">
                {d.content.valorantNote}
              </CompatibilityNote>
            </div>
          </Tagged>
        </div>
      </Block>
    </Section>
  );
}

/* ------------------------------------------------ 8 · Banners ------------------------------------------------ */

export function BannerSection({ d }: { d: ShowcaseData }) {
  const { L, banners: b } = d;
  const [endsAt] = useState(
    () => Date.now() + 5 * 3600 * 1000 + 42 * 60 * 1000,
  );
  return (
    <Section
      id="banner"
      title={L("٨ · البانرات", "8 · Banners")}
      intro={L(
        "صورة سطح المكتب (1600×600 أو 1920×600) وصورة الموبايل (800×800) مصدران منفصلان عبر <picture>؛ لا يوجد قص تلقائي. لا توجد صور موبايل بعد: كل البانرات هنا تعرض صورة سطح المكتب كاملة على الموبايل (الحالة الاحتياطية).",
        "Desktop (1600×600 or 1920×600) and mobile (800×800) are separate sources in a <picture>; nothing is auto-cropped. No mobile artwork exists yet: every banner here shows the desktop image whole on mobile (the fallback).",
      )}
    >
      <Block
        title={L(
          "رئيسي (صورة فقط) — النص داخل الصورة والوصف في alt",
          "Hero (image only) — words live in the artwork and its alt text",
        )}
      >
        <HeroBanner
          art={{ desktop: b.pubg }}
          href="/products/pubg-mobile"
          priority
        />
      </Block>
      <Block
        title={L(
          "دوّار — بلا تشغيل تلقائي، أسهم ونقاط",
          "Carousel — no autoplay, arrows and dots",
        )}
      >
        <HeroCarousel
          label={L("العروض", "Offers")}
          slides={[
            {
              id: "1",
              art: { desktop: b.pubg },
              href: "/products/pubg-mobile",
            },
            {
              id: "2",
              art: { desktop: b.freeFire },
              href: "/products/free-fire",
            },
            {
              id: "3",
              art: { desktop: b.pubg },
              href: "/products/pubg-mobile",
            },
          ]}
        />
      </Block>
      <Block
        title={L(
          "عرض بنص (HTML فوق لوحة، لا فوق الصورة)",
          "Promo with text (HTML on a panel, not on the art)",
        )}
      >
        <PromoBanner
          art={{ desktop: b.pubg }}
          kicker={L("ببجي موبايل", "PUBG Mobile")}
          title={L(
            "اشحن شداتك برقم اللاعب",
            "Top up your UC with your Player ID",
          )}
          text={L(
            "بدون كلمة مرور. اختر الباقة وادفع بالمحفظة أو إنستاباي.",
            "No password. Pick a package and pay by wallet or InstaPay.",
          )}
          cta={L("اشحن الآن", "Top up now")}
          href="/products/pubg-mobile"
        />
      </Block>
      <Block
        title={L("ثانوي (اثنان جنبًا إلى جنب)", "Secondary (side by side)")}
      >
        <CampaignPair
          items={[
            {
              id: "a",
              art: { desktop: b.pubg },
              href: "/products/pubg-mobile",
            },
            {
              id: "b",
              art: { desktop: b.freeFire },
              href: "/products/free-fire",
            },
          ]}
        />
      </Block>
      <Block title={L("مدمج · تصنيف · بلاطة", "Compact · category · tile")}>
        <div className={grid2}>
          <Tagged name={L("عرض مدمج", "Compact promo")}>
            <CompactPromo
              art={d.categories[0].art!}
              title={L("ألعاب الباتل رويال", "Battle royale games")}
              text={L("8 ألعاب", "8 games")}
              cta={L("تصفح", "Browse")}
              href="/categories/battle-royale"
            />
          </Tagged>
          <Tagged name={L("بلاطة عرض", "Promo tile")}>
            <div className="max-w-[220px]">
              <PromoTile
                art={d.categories[3].art!}
                title={L("الجاتشا والأنمي", "Gacha & Anime")}
                href="/categories/gacha-anime"
              />
            </div>
          </Tagged>
          <Tagged
            name={L("بانر تصنيف", "Category banner")}
            className="md:col-span-2"
          >
            <CategoryBanner
              art={d.categories[0].art!}
              title={d.categories[0].name}
              text={d.categories[0].description}
            />
          </Tagged>
        </div>
      </Block>
      <Block
        title={L("إعلان · عد تنازلي", "Announcement · countdown")}
        note={L(
          "العد التنازلي فقط لعرض له تاريخ انتهاء حقيقي.",
          "Countdown only for an offer with a real end date.",
        )}
      >
        <div className="flex flex-col gap-4">
          <AnnouncementStrip
            text={L(
              "إعلان المتجر يُكتب من لوحة التحكم (StoreSetting).",
              "The store announcement is written in the dashboard (StoreSetting).",
            )}
            href="/"
            more={L("التفاصيل", "Details")}
          />
          <CountdownPanel
            title={L("عرض محاكاة ينتهي خلال", "Simulated offer ends in")}
            endsAt={endsAt}
            label={L("الوقت المتبقي", "Time left")}
            units={{ h: L("س", "h"), m: L("د", "m"), s: L("ث", "s") }}
            endedLabel={L("انتهى العرض", "Offer ended")}
            action={
              <Button size="sm" variant="secondary">
                {L("شاهد العرض", "See the offer")}
              </Button>
            }
          />
        </div>
      </Block>
    </Section>
  );
}

/* ------------------------------------------------ 9 · Sections and collections ------------------------------------------------ */

export function CollectionSection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  return (
    <Section
      id="sections"
      title={L("٩ · الأقسام والمجموعات", "9 · Sections and collections")}
      intro={L(
        "أقسام الصفحة الرئيسية في الخلفية: التصنيفات، الشحن، الأكثر طلبًا، بطاقات الهدايا. الشريط يمرر بالسحب، والأسهم على الشاشات الكبيرة فقط.",
        "The backend's home sections: categories, top-ups, popular, gift cards. Rails scroll by swipe; arrows only on larger screens.",
      )}
    >
      <Block title={L("شريط أفقي", "Rail")}>
        <RailSection
          title={L("شحن الألعاب", "Game top-ups")}
          subtitle={L(
            "برقم اللاعب، بدون كلمة مرور",
            "With your Player ID, no password",
          )}
          kind="topup"
          viewAll={{ href: "/topups" }}
        >
          {d.topups.map((p) => (
            <li key={p.id}>
              <ProductCard variant="clean" product={p} sizes={RAIL_SIZES} />
            </li>
          ))}
        </RailSection>
      </Block>
      <Block title={L("قسم مميز", "Featured section")}>
        <RailSection
          title={L("الأكثر طلبًا", "Popular")}
          kicker={L("هذا الأسبوع (محاكاة)", "This week (simulated)")}
          kind="gift"
          featured
        >
          {d.giftCards.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} sizes={RAIL_SIZES} variant="minimal" />
            </li>
          ))}
        </RailSection>
      </Block>
      <Block title={L("شريط تصنيفات", "Category rail")}>
        <Rail
          kind="category"
          label={L("التصنيفات", "Categories")}
          header={(arrows) => (
            <SectionHeader
              title={L("التصنيفات", "Categories")}
              count={10}
              arrows={arrows}
              viewAll={{ href: "/categories" }}
            />
          )}
        >
          {d.categories.slice(0, 9).map((c) => (
            <li key={c.slug}>
              <CategoryCard
                category={c}
                variant="cover"
                sizes="(min-width: 768px) 200px, 150px"
              />
            </li>
          ))}
        </Rail>
      </Block>
      <Block title={L("شبكة", "Grid")}>
        <section
          className="cm-section"
          aria-label={L("بطاقات الهدايا", "Gift cards")}
        >
          <SectionHeader
            title={L("بطاقات الهدايا", "Gift cards")}
            count={6}
            viewAll={{ href: "/gift-cards" }}
          />
          <CollectionGrid kind="gift">
            {d.giftCards.map((p) => (
              <li key={p.id}>
                <ProductCard
                  variant="footer"
                  product={p}
                  sizes="(min-width: 1100px) 210px, (min-width: 840px) 25vw, (min-width: 560px) 33vw, 50vw"
                />
              </li>
            ))}
          </CollectionGrid>
        </section>
      </Block>
      <Block title={L("قائمة مدمجة", "Compact list")}>
        <CollectionGrid kind="compact" label={L("كل المنتجات", "All products")}>
          {d.allProducts.slice(0, 9).map((p) => (
            <li key={p.id}>
              <ProductRow variant="compact" product={p} />
            </li>
          ))}
        </CollectionGrid>
      </Block>
    </Section>
  );
}

/* ------------------------------------------------ 10 · Payment ------------------------------------------------ */

export function PaymentSection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  const pm = d.payments;
  return (
    <Section
      id="payment"
      title={L("١٠ · الدفع", "10 · Payment")}
      intro={L(
        "الدفع عبر Cashly: المحافظ الأربع وإنستاباي، والعميل يختار الوسيلة في صفحة Cashly. لذلك المحدد هنا عرض فقط (إن قررنا نقل الاختيار للمتجر لاحقًا). لا شعارات رسمية مقلدة: الاسم وأيقونة عامة.",
        "Payment runs through Cashly: four wallets and InstaPay, and the customer picks the method on Cashly's page. So the selector here is presentational (if we ever move that choice into the store). No imitation logos: the name with a generic icon.",
      )}
    >
      <div className={grid2}>
        <Tagged name={L("شريط وسائل الدفع", "Payment strip")}>
          <PaymentStrip methods={pm} label={L("ادفع بـ", "Pay with")} />
        </Tagged>
        <Tagged name={L("صفوف", "Rows")}>
          <div>
            {pm.slice(0, 3).map((m) => (
              <PaymentRow key={m.id} method={m} />
            ))}
            <PaymentRow
              method={{
                ...pm[4],
                disabled: true,
                disabledReason: L("غير متاح الآن", "Not available now"),
              }}
            />
          </div>
        </Tagged>
        <Tagged
          name={L("محدد (مجموعة اختيار واحدة)", "Selector (one radio group)")}
        >
          <PaymentSelector
            label={L("وسيلة الدفع", "Payment method")}
            methods={pm}
            defaultValue="vodafone-cash"
          />
        </Tagged>
        <Tagged name={L("خيارات مدمجة", "Compact options")}>
          <CompactPaymentOptions
            label={L("وسيلة الدفع", "Payment method")}
            methods={pm}
            defaultValue="instapay"
          />
        </Tagged>
        <Tagged name={L("تعليمات", "Instructions")}>
          <PaymentInstructions
            title={L("كيف تدفع", "How to pay")}
            steps={
              d.ar
                ? [
                    "اضغط «ادفع» لتنتقل إلى صفحة الدفع الآمنة.",
                    "اختر محفظتك أو إنستاباي وأكمل الدفع هناك.",
                    "ستعود تلقائيًا إلى صفحة طلبك.",
                  ]
                : [
                    "Press “Pay” to go to the secure payment page.",
                    "Choose your wallet or InstaPay and complete the payment there.",
                    "You come back to your order page automatically.",
                  ]
            }
          />
        </Tagged>
        <Tagged name={L("المبلغ المطلوب", "Amount due")}>
          <PaymentAmount
            amount={1110}
            note={L("يُحصّل بالجنيه الكامل", "Charged in whole pounds")}
          />
        </Tagged>
      </div>
    </Section>
  );
}

/* ------------------------------------------------ 11 · Purchase ------------------------------------------------ */

export function PurchaseSection({ d }: { d: ShowcaseData }) {
  const { L, p } = d;
  const pkg = d.packages.pubgUc[2];
  const qtyTexts = {
    decrease: L("إنقاص", "Decrease"),
    increase: L("زيادة", "Increase"),
    limit: L("الحد الأقصى 10", "Maximum 10"),
    each: L("للواحدة", "each"),
  };
  const totals = {
    subtotal: L("المجموع", "Subtotal"),
    discount: L("خصم", "Discount"),
    fee: L("رسوم", "Fee"),
    total: L("الإجمالي", "Total"),
    title: L("ملخص الدفع", "Payment summary"),
  };
  return (
    <Section
      id="purchase"
      title={L("١١ · الشراء", "11 · Purchase")}
      intro={L(
        "طلب واحد = باقة واحدة بكمية حتى 10 (maxOrderQuantity). لا توجد سلة ولا كوبونات في الخلفية، فلم تُصمم.",
        "One order = one package with a quantity up to 10 (maxOrderQuantity). The backend has no cart and no coupons, so neither is designed.",
      )}
    >
      <div className={grid2}>
        <Tagged name={L("الباقة المختارة", "Selected package")}>
          <SelectedPackage
            pkg={pkg}
            region={L("عالمي", "Global")}
            onChange={() => {}}
            changeLabel={L("تغيير", "Change")}
          />
        </Tagged>
        <Tagged name={L("ملخص الطلب", "Purchase summary")}>
          <PurchaseSummary
            title={L("طلبك", "Your order")}
            line={{
              product: p.pubg.name,
              art: p.pubg.art,
              ratio: "3/4",
              pkg,
              region: L("عالمي", "Global"),
              account: [
                { label: L("رقم اللاعب", "Player ID"), value: "5123456789" },
              ],
              quantity: 2,
            }}
          />
        </Tagged>
        <Tagged name={L("الكمية", "Quantity")}>
          <QuantityField
            variant="each"
            label={L("الكمية", "Quantity")}
            unitPrice={pkg.price}
            texts={qtyTexts}
          />
        </Tagged>
        <Tagged name={L("المجاميع", "Totals")}>
          <TotalsBlock unitPrice={pkg.price} quantity={2} labels={totals} />
        </Tagged>
        <Tagged
          name={L(
            "زر الشراء · معطل · تحميل",
            "Buy action · disabled · loading",
          )}
        >
          <div className="flex flex-col gap-5">
            <PurchaseAction
              total={1110}
              cta={L("ادفع الآن", "Pay now")}
              note={L(
                "ستنتقل إلى صفحة الدفع الآمنة",
                "You'll go to the secure payment page",
              )}
            />
            <PurchaseAction
              total={0}
              cta={L("ادفع الآن", "Pay now")}
              disabled
              hint={L("أدخل رقم اللاعب أولًا", "Enter your Player ID first")}
            />
            <PurchaseAction
              total={1110}
              cta={L("ادفع الآن", "Pay now")}
              loading
            />
          </div>
        </Tagged>
        <Tagged
          name={L(
            "شريط ثابت للموبايل (معروض مكانه)",
            "Mobile sticky bar (shown in place)",
          )}
        >
          <div className="flex flex-col gap-3">
            <BuyBar
              variant="simple"
              inline
              pkgName={pkg.name}
              total={pkg.price}
              cta={L("اشحن الآن", "Top up now")}
            />
            <BuyBar
              variant="simple"
              inline
              cta={L("اختر باقة", "Choose a package")}
              disabled
            />
          </div>
        </Tagged>
        <Tagged
          name={L("ملخص الدفع الكامل", "Checkout summary")}
          className="md:col-span-2"
        >
          <div className="max-w-[440px]">
            <CheckoutSummary title={L("ملخص الطلب", "Order summary")}>
              <PurchaseSummary
                title={L("طلبك", "Your order")}
                line={{
                  product: p.pubg.name,
                  art: p.pubg.art,
                  ratio: "3/4",
                  pkg,
                  quantity: 2,
                }}
              />
              <TotalsBlock unitPrice={pkg.price} quantity={2} labels={totals} />
              <PurchaseAction total={1110} cta={L("ادفع الآن", "Pay now")} />
            </CheckoutSummary>
          </div>
        </Tagged>
      </div>
    </Section>
  );
}

/* ------------------------------------------------ 12 · Player account ------------------------------------------------ */

export function AccountSection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  const accts: GameAccount[] = [
    {
      id: "a1",
      game: L("ببجي موبايل", "PUBG Mobile"),
      playerId: "5123456789",
      playerName: "ArcSniper",
      nickname: L("حسابي", "Main"),
    },
    {
      id: "a2",
      game: L("موبايل ليجندز", "Mobile Legends"),
      playerId: "0123456",
      serverId: "2041",
      nickname: L("حساب أخي", "Brother's"),
    },
  ];
  const texts = {
    playerId: L("رقم اللاعب", "Player ID"),
    server: L("السيرفر", "Server"),
    verified: L("تم التحقق من الحساب", "Account confirmed"),
    unsupported: L(
      "لا يمكن التحقق من الاسم لهذه اللعبة. تأكد من الرقم.",
      "The name can't be checked for this game. Double-check the ID.",
    ),
    notfound: L(
      "لم يتم العثور على حساب بهذا الرقم",
      "No account found for this ID",
    ),
  };
  return (
    <Section
      id="account"
      title={L("١٢ · حساب اللاعب", "12 · Player account")}
      intro={L(
        "حول حقلي رقم اللاعب والسيرفر المعتمدين (لم يتغيرا). الاسم يظهر فقط إن أكده المزود. المعرفات LTR وتحتفظ بالأصفار البادئة. الحسابات المحفوظة غير مدعومة في الخلفية بعد: هذه اقتراحات.",
        "Around the approved Player ID / Server inputs (unchanged). The name only appears when a provider confirmed it. IDs are LTR and keep leading zeros. Saved accounts aren't supported by the backend yet: these are proposals.",
      )}
    >
      <div className={grid2}>
        <Tagged name={L("ملخص · تم التحقق", "Summary · verified")}>
          <AccountSummary account={accts[0]} state="verified" texts={texts} />
        </Tagged>
        <Tagged
          name={L("ملخص · لا يدعم التحقق", "Summary · lookup not supported")}
        >
          <AccountSummary
            account={accts[1]}
            state="unsupported"
            texts={texts}
          />
        </Tagged>
        <Tagged name={L("ملخص · غير موجود", "Summary · not found")}>
          <AccountSummary
            account={{ ...accts[0], playerName: undefined }}
            state="notfound"
            texts={texts}
          />
        </Tagged>
        <Tagged name={L("معلومات الحساب", "Account info")}>
          <GameAccountInfo
            rows={[
              { key: L("اللعبة", "Game"), value: accts[1].game },
              {
                key: L("رقم اللاعب", "Player ID"),
                value: <bdi dir="ltr">{accts[1].playerId}</bdi>,
              },
              {
                key: L("السيرفر", "Server"),
                value: <bdi dir="ltr">{accts[1].serverId}</bdi>,
              },
            ]}
          />
        </Tagged>
        <Tagged name={L("حساب محفوظ (مقترح)", "Saved account (proposal)")}>
          <div className="flex flex-col gap-3">
            <SavedAccountCard
              account={accts[0]}
              texts={{
                ...texts,
                edit: L("تعديل", "Edit"),
                remove: L("حذف", "Remove"),
              }}
            />
            <SavedAccountRow account={accts[1]} />
          </div>
        </Tagged>
        <Tagged name={L("اختيار حساب (مقترح)", "Account selector (proposal)")}>
          <AccountSelector
            label={L("اشحن إلى", "Top up to")}
            accounts={accts}
            newLabel={L("حساب آخر", "Another account")}
            newHint={L("أدخل رقم لاعب جديد", "Enter a new Player ID")}
            defaultValue="a1"
          />
        </Tagged>
      </div>
    </Section>
  );
}

/* ------------------------------------------------ 13 · Orders and delivery ------------------------------------------------ */

export function OrderSection({ d }: { d: ShowcaseData }) {
  const { L, p } = d;
  const base = (
    id: string,
    number: number,
    status: OrderSummaryData["status"],
    extra?: Partial<OrderSummaryData>,
  ): OrderSummaryData => ({
    id,
    number,
    product: p.pubg.name,
    pkg: L("660 شدة", "660 UC"),
    kind: "TOPUP",
    art: p.pubg.art,
    ratio: "3/4",
    quantity: 1,
    total: 555,
    status,
    date: L("13 ديسمبر 2026، 8:40 م", "13 Dec 2026, 8:40 PM"),
    href: `/orders/${number}`,
    ...extra,
  });
  const orders = [
    base("o1", 10482, "COMPLETED"),
    base("o2", 10481, "PROCESSING", { quantity: 2, total: 1110 }),
    base("o3", 10475, "PENDING_PAYMENT", {
      product: p.valorant.name,
      pkg: "1700 VP",
      kind: "GIFT_CARD",
      art: p.valorant.art,
      ratio: "1/1",
      total: 585,
    }),
    base("o4", 10470, "FAILED"),
    base("o5", 10466, "REFUNDED"),
  ];
  const t = {
    reveal: L("إظهار الكود", "Show code"),
    hide: L("إخفاء الكود", "Hide code"),
    copy: L("نسخ", "Copy"),
    copied: L("تم النسخ", "Copied"),
    failed: L("تعذر النسخ", "Couldn't copy"),
    label: L("كود البطاقة", "Card code"),
  };
  const pay = {
    paid: L("تم الدفع", "Paid"),
    waiting: L("في انتظار الدفع", "Waiting for payment"),
    issue: L("لم يكتمل الدفع", "Payment didn't go through"),
    retry: L("ادفع مرة أخرى", "Pay again"),
  };
  const steps = { label: L("حالة الطلب", "Order progress") };
  return (
    <Section
      id="order"
      title={L("١٣ · الطلبات والتسليم", "13 · Orders and delivery")}
      intro={L(
        "الحالات مطابقة لـ OrderStatus في الخلفية. أرقام الطلبات والأكواد محاكاة.",
        "Statuses match the backend's OrderStatus. Order numbers and codes are simulated.",
      )}
    >
      <Block title={L("شارات الحالة", "Status tags")}>
        <div className="flex flex-wrap gap-2">
          {(
            [
              "PENDING_PAYMENT",
              "PAID",
              "PROCESSING",
              "COMPLETED",
              "FAILED",
              "REFUNDED",
              "CANCELED",
            ] as const
          ).map((s) => (
            <OrderStatusTag key={s} status={s} />
          ))}
        </div>
      </Block>
      <Block title={L("بطاقات وصفوف الطلبات", "Order cards and rows")}>
        <div className={grid2}>
          <div className="flex flex-col gap-3">
            {orders.slice(0, 3).map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </div>
          <ul className="m-0 list-none p-0" aria-label={L("الطلبات", "Orders")}>
            {orders.map((o) => (
              <OrderRow key={o.id} order={o} />
            ))}
          </ul>
        </div>
      </Block>
      <Block title={L("التقدم", "Progress")}>
        <div className={grid3}>
          <Tagged name={L("قيد التنفيذ", "Processing")}>
            <OrderProgress
              status="PROCESSING"
              label={steps.label}
              times={{ PENDING_PAYMENT: "8:40", PAID: "8:41" }}
            />
          </Tagged>
          <Tagged name={L("مكتمل", "Completed")}>
            <OrderProgress
              status="COMPLETED"
              label={steps.label}
              times={{
                PENDING_PAYMENT: "8:40",
                PAID: "8:41",
                PROCESSING: "8:41",
                COMPLETED: "8:43",
              }}
            />
          </Tagged>
          <Tagged name={L("فشل", "Failed")}>
            <OrderProgress status="FAILED" label={steps.label} />
          </Tagged>
        </div>
      </Block>
      <Block title={L("التسليم الرقمي والدفع", "Digital delivery and payment")}>
        <div className={grid2}>
          <Tagged
            name={L(
              "كود البطاقة (مخفي افتراضيًا)",
              "Gift code (hidden by default)",
            )}
          >
            <GiftCode code="XXXX-SIMU-LATE-D000" texts={t} />
          </Tagged>
          <Tagged name={L("التسليم", "Delivery")}>
            <div className="flex flex-col gap-4">
              <DeliveryInfo
                kind="TOPUP"
                account="5123456789"
                texts={{
                  topup: L(
                    "تُضاف الشدات مباشرة إلى الحساب.",
                    "The UC is added straight to the account.",
                  ),
                  gift: "",
                  to: L("إلى رقم اللاعب", "To Player ID"),
                }}
              />
              <DeliveryInfo
                kind="GIFT_CARD"
                texts={{
                  topup: "",
                  gift: L(
                    "يظهر الكود في صفحة الطلب بعد اكتماله.",
                    "The code appears on the order page once it's completed.",
                  ),
                  to: "",
                }}
              />
            </div>
          </Tagged>
          <Tagged
            name={L("حالة الدفع", "Payment status")}
            className="md:col-span-2"
          >
            <div className="flex flex-col gap-3">
              <PaymentStatus
                state="paid"
                method={L("فودافون كاش", "Vodafone Cash")}
                amount={555}
                texts={pay}
              />
              <PaymentStatus state="waiting" amount={555} texts={pay} />
              <PaymentStatus
                state="issue"
                amount={555}
                texts={pay}
                onRetry={() => {}}
              />
            </div>
          </Tagged>
          <Tagged name={L("تفاصيل الطلب", "Order details")}>
            <OrderInfo
              rows={[
                {
                  key: L("رقم الطلب", "Order"),
                  value: <bdi dir="ltr">#10482</bdi>,
                },
                { key: L("الباقة", "Package"), value: L("660 شدة", "660 UC") },
                { key: L("الكمية", "Quantity"), value: "1" },
                {
                  key: L("الإجمالي", "Total"),
                  value: <Amount value={555} />,
                  total: true,
                },
              ]}
            />
          </Tagged>
        </div>
      </Block>
    </Section>
  );
}

/* ------------------------------------------------ 14 · Search and discovery ------------------------------------------------ */

export function SearchSection({ d }: { d: ShowcaseData }) {
  const { L, p } = d;
  const q = L("ببجي", "pubg");
  return (
    <Section
      id="search"
      title={L("١٤ · البحث والاكتشاف", "14 · Search and discovery")}
    >
      <div className={grid2}>
        <Tagged
          name={L(
            "لوحة الاقتراحات (أثناء الكتابة)",
            "Suggestion panel (while typing)",
          )}
        >
          <SuggestionPanel
            query={q}
            groups={[
              {
                title: L("اقتراحات", "Suggestions"),
                kind: "text",
                items: (
                  <>
                    <SuggestionItem
                      text={L("ببجي موبايل شدات", "pubg mobile uc")}
                      query={q}
                      href="/search?q=pubg"
                    />
                    <SuggestionItem
                      text={L("ببجي برايم", "pubg prime")}
                      query={q}
                      href="/search?q=prime"
                    />
                  </>
                ),
              },
              {
                title: L("التصنيفات", "Categories"),
                kind: "category",
                items: <CategoryResult category={d.categories[0]} />,
              },
            ]}
          />
        </Tagged>
        <Tagged
          name={L(
            "لوحة فارغة: الأخيرة والشائعة",
            "Empty panel: recent and popular",
          )}
        >
          <SuggestionPanel
            groups={[
              {
                title: L("عمليات البحث الأخيرة", "Recent searches"),
                kind: "recent",
                items: (
                  <>
                    <RecentSearch
                      text={L("فري فاير", "free fire")}
                      href="/search?q=ff"
                      removeLabel={L("حذف", "Remove")}
                    />
                    <RecentSearch
                      text={L("بطاقة ستيم", "steam card")}
                      href="/search?q=steam"
                      removeLabel={L("حذف", "Remove")}
                    />
                  </>
                ),
              },
              {
                title: L("الأكثر بحثًا", "Popular"),
                kind: "popular",
                items: (
                  <>
                    <PopularSearch
                      text={L("ببجي", "PUBG")}
                      href="/search?q=pubg"
                    />
                    <PopularSearch
                      text={L("فالورانت", "Valorant")}
                      href="/search?q=valorant"
                    />
                    <PopularSearch
                      text={L("بلايستيشن", "PlayStation")}
                      href="/search?q=ps"
                    />
                  </>
                ),
              },
            ]}
          />
        </Tagged>
        <Tagged name={L("النتائج", "Results")}>
          <SearchResultList
            variant="dense"
            products={[p.pubg, d.states.mixed]}
            query={q}
            summary={L("نتيجتان لـ «ببجي»", "2 results for “pubg”")}
          />
        </Tagged>
        <Tagged name={L("تحميل", "Loading")}>
          <SearchResultList
            variant="dense"
            loading
            products={[]}
            query=""
            loadingLabel={L("جاري البحث", "Searching")}
            rows={3}
          />
        </Tagged>
        <Tagged
          name={L("شريط الفلاتر", "Filter bar")}
          className="md:col-span-2"
        >
          <FilterBar
            filterLabel={L("تصفية", "Filter")}
            sortLabel={L("ترتيب", "Sort")}
            active={2}
            summary={L("12 منتجًا", "12 products")}
            countLabel={(n) => L(`${n} فلاتر مفعلة`, `${n} filters on`)}
          />
        </Tagged>
      </div>
    </Section>
  );
}

/* ------------------------------------------------ 15 · Store information ------------------------------------------------ */

export function InfoSection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  // Only facts the store's own setup supports: no delivery times, guarantees or ratings.
  const benefits: Benefit[] = [
    {
      id: "id",
      icon: <KeyRound />,
      title: L("برقم اللاعب فقط", "Player ID only"),
      text: L(
        "لا نطلب كلمة المرور أو بيانات الدخول.",
        "We never ask for your password or login.",
      ),
    },
    {
      id: "egp",
      icon: <Wallet />,
      title: L("ادفع بالجنيه", "Pay in pounds"),
      text: L("المحافظ الإلكترونية وإنستاباي.", "Mobile wallets and InstaPay."),
    },
    {
      id: "auto",
      icon: <Zap />,
      title: L("تتبع طلبك", "Track your order"),
      text: L(
        "حالة الطلب محدثة في صفحته.",
        "Your order page shows its live status.",
      ),
    },
    {
      id: "help",
      icon: <Headphones />,
      title: L("دعم بالعربية", "Support in Arabic"),
      text: L("تواصل معنا من صفحة المساعدة.", "Reach us from the help page."),
    },
  ];
  return (
    <Section
      id="info"
      title={L(
        "١٥ · معلومات المتجر والثقة",
        "15 · Store information and trust",
      )}
      intro={L(
        "لا ادعاءات مخترعة: لا أوقات تسليم ولا ضمانات ولا تقييمات. النصوص هنا مسودات تحتاج موافقتك قبل النشر.",
        "No invented claims: no delivery times, guarantees or ratings. The copy here is draft and needs your approval before going live.",
      )}
    >
      <div className="flex flex-col gap-8">
        <Tagged name={L("المزايا", "Benefits")}>
          <BenefitCollection
            benefits={benefits}
            label={L("لماذا جيم آرك", "Why GameArc")}
          />
        </Tagged>
        <Tagged name={L("المزايا (شريط مدمج)", "Benefits (compact strip)")}>
          <BenefitCollection
            benefits={benefits}
            compact
            label={L("لماذا جيم آرك", "Why GameArc")}
          />
        </Tagged>
        <div className={grid2}>
          <Tagged name={L("كتلة معلومات", "Info block")}>
            <InfoBlock
              icon={<MessageCircle />}
              title={L("تحتاج مساعدة؟", "Need help?")}
              links={[
                { href: "/help", label: L("مركز المساعدة", "Help centre") },
                { href: "/contact", label: L("تواصل معنا", "Contact us") },
              ]}
            >
              <p>
                {L(
                  "وسائل التواصل تُدار من إعدادات المتجر.",
                  "Contact options come from the store settings.",
                )}
              </p>
            </InfoBlock>
          </Tagged>
          <Tagged name={L("كتلة معلومات", "Info block")}>
            <InfoBlock
              icon={<ShieldCheck />}
              title={L("الدفع عبر Cashly", "Payment through Cashly")}
            >
              <p>
                {L(
                  "تدفع في صفحة Cashly؛ نحن لا نرى بيانات محفظتك.",
                  "You pay on Cashly's page; we never see your wallet details.",
                )}
              </p>
            </InfoBlock>
          </Tagged>
          <Tagged name={L("تنبيه قبل الشراء", "Purchase notice")}>
            <PurchaseNotice
              title={L("تأكد من رقم اللاعب", "Check your Player ID")}
            >
              {d.content.note}
            </PurchaseNotice>
          </Tagged>
          <Tagged name={L("ملاحظة معلومات", "Info notice")}>
            <PurchaseNotice tone="info">
              {d.content.valorantNote}
            </PurchaseNotice>
          </Tagged>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------ 16 · Content ------------------------------------------------ */

export function ContentSection({ d }: { d: ShowcaseData }) {
  const { L, p } = d;
  return (
    <Section
      id="content"
      title={L("١٦ · المحتوى", "16 · Content")}
      intro={L(
        "محتوى ببجي الحقيقي من الكتالوج. الأسئلة الشائعة تستخدم الأكورديون المعتمد.",
        "Real PUBG content from the catalogue. The FAQ uses the approved accordion.",
      )}
    >
      <div className={grid2}>
        <Tagged name={L("الوصف", "Description")}>
          <About variant="intro" text={d.content.description} />
        </Tagged>
        <Tagged
          name={L(
            "محتوى منسق (فقرات وقوائم، بلا HTML)",
            "Rich content (paragraphs and lists, no HTML)",
          )}
        >
          <About variant="rich" text={d.content.rich} />
        </Tagged>
        <Tagged name={L("خطوات مرقمة", "Numbered steps")}>
          <HowTo
            variant="list"
            title={L("طريقة الشحن", "How to top up")}
            steps={d.content.steps}
          />
        </Tagged>
        <Tagged name={L("خطوات بخط زمني", "Timeline steps")}>
          <HowTo
            variant="timeline"
            title={L("طريقة الشحن", "How to top up")}
            steps={d.content.steps}
          />
        </Tagged>
        <Tagged name={L("الأسئلة الشائعة", "FAQ")}>
          <Faq
            variant="compact"
            title={L("الأسئلة الشائعة", "FAQ")}
            faqs={d.content.faqs}
          />
        </Tagged>
        <Tagged name={L("ملخص المنتج", "Product summary")}>
          <ProductInfoSummary
            title={L("عن المنتج", "About this product")}
            rows={[
              {
                key: L("النوع", "Type"),
                value: L("شحن مباشر", "Direct top-up"),
              },
              { key: L("المنطقة", "Region"), value: L("عالمي", "Global") },
              {
                key: L("مطلوب", "Needed"),
                value: L("رقم اللاعب", "Player ID"),
              },
              { key: L("العملة", "Currency"), value: "UC" },
            ]}
          />
        </Tagged>
        <Tagged
          name={L("معلومات اللعبة", "Game info")}
          className="md:col-span-2"
        >
          <GameInfo
            title={p.pubg.name}
            media={<ArtFrame art={p.pubg.art} ratio="3/4" sizes="120px" />}
            facts={[
              {
                key: L("التصنيف", "Category"),
                value: L("باتل رويال", "Battle Royale"),
              },
              { key: L("المنصة", "Platform"), value: "Android · iOS" },
              { key: L("الناشر", "Publisher"), value: "Level Infinite" },
            ]}
          >
            <p className="cm-desc">{d.content.description}</p>
          </GameInfo>
        </Tagged>
      </div>
    </Section>
  );
}
