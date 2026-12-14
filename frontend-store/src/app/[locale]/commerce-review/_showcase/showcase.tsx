"use client";

import Image from "next/image";
import { CommerceProvider } from "@/components/commerce/i18n";
import { DsRoot } from "@/components/ds/root";
import { Toaster } from "@/components/ds/toast";
import { Link } from "@/i18n/navigation";
import { CategorySection, GiftSection, PackageSection, ShortcutSection, TopupSection, VariantSection } from "./cards";
import { getData } from "./data";
import { AccountSection, BannerSection, CollectionSection, ContentSection, InfoSection, OrderSection, PaymentSection, PriceSection, PurchaseSection, SearchSection } from "./families";

const NAV = {
  ar: [
    ["gift", "بطاقات الهدايا"],
    ["topup", "الشحن"],
    ["category", "التصنيفات"],
    ["shortcut", "الاختصارات"],
    ["package", "الباقات"],
    ["variants", "الأشكال والحالات"],
    ["price", "الأسعار"],
    ["banner", "البانرات"],
    ["sections", "الأقسام"],
    ["payment", "الدفع"],
    ["purchase", "الشراء"],
    ["account", "الحساب"],
    ["order", "الطلبات"],
    ["search", "البحث"],
    ["info", "الثقة"],
    ["content", "المحتوى"],
  ],
  en: [
    ["gift", "Gift cards"],
    ["topup", "Top-ups"],
    ["category", "Categories"],
    ["shortcut", "Shortcuts"],
    ["package", "Packages"],
    ["variants", "Variants & states"],
    ["price", "Prices"],
    ["banner", "Banners"],
    ["sections", "Sections"],
    ["payment", "Payment"],
    ["purchase", "Purchase"],
    ["account", "Account"],
    ["order", "Orders"],
    ["search", "Search"],
    ["info", "Trust"],
    ["content", "Content"],
  ],
} as const;

/** Phase 2 review: commerce cards and reusable compositions, on simulated data only. */
export function Showcase({ locale }: { locale: string }) {
  const d = getData(locale);
  const en = locale === "en";
  const dir = en ? "ltr" : "rtl";
  return (
    <DsRoot dir={dir} lang={locale} className="min-h-screen bg-[var(--bg-page)]">
      <CommerceProvider locale={locale}>
        <Toaster label={en ? "Notifications" : "الإشعارات"} closeLabel={en ? "Dismiss" : "إغلاق"}>
          <header className="border-b border-[var(--divider)] bg-white">
            <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-5 py-4 sm:px-8">
              <Image src="/brand/logo-lockup.png" alt="GameArc" width={773} height={202} className="h-9 w-[138px] max-w-none sm:h-10 sm:w-[153px]" priority />
              <h1 className="t-caption m-0 font-[inherit] max-sm:sr-only">{en ? "Commerce components · review (internal)" : "مكونات المتجر · مراجعة (داخلي)"}</h1>
              <Link href="/commerce-review" locale={en ? "ar" : "en"} className="ds-btn ms-auto" data-variant="outline" data-size="sm">
                <span className="ds-btn__label">{en ? "العربية" : "English"}</span>
              </Link>
            </div>
          </header>

          <nav className="kit-nav" aria-label={en ? "Sections" : "الأقسام"}>
            <ul className="mx-auto max-w-[1200px] px-4 sm:px-8">
              {(en ? NAV.en : NAV.ar).map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-3 pt-6 pb-24 sm:px-8">
            <p className="t-caption m-0">
              {en
                ? "Simulated data only. Names, artwork, top-up prices and PUBG / Free Fire / Valorant packages come from the live catalogue; gift card brands outside the catalogue, discounts, stock states, orders, codes and IDs are simulated. Nothing on this page buys, pays, looks up or sends anything. Each family shows proposals for you to choose from: nothing is final."
                : "بيانات محاكاة فقط. الأسماء والصور وأسعار الشحن وباقات ببجي وفري فاير وفالورانت من الكتالوج الحقيقي؛ أما بطاقات الهدايا غير الموجودة في الكتالوج والخصومات وحالات المخزون والطلبات والأكواد والأرقام فمحاكاة. لا شيء في هذه الصفحة يشتري أو يدفع أو يستعلم أو يرسل. كل عائلة تعرض اقتراحات تختار منها: لا شيء نهائي."}
            </p>
            <GiftSection d={d} />
            <TopupSection d={d} />
            <CategorySection d={d} />
            <ShortcutSection d={d} />
            <PackageSection d={d} />
            <VariantSection d={d} />
            <PriceSection d={d} />
            <BannerSection d={d} />
            <CollectionSection d={d} />
            <PaymentSection d={d} />
            <PurchaseSection d={d} />
            <AccountSection d={d} />
            <OrderSection d={d} />
            <SearchSection d={d} />
            <InfoSection d={d} />
            <ContentSection d={d} />
          </main>
        </Toaster>
      </CommerceProvider>
    </DsRoot>
  );
}
