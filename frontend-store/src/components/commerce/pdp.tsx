"use client";

import { Gift, Globe2, Info, Search, Zap } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Alert } from "@/components/ds/feedback";
import { QuantityStepper } from "@/components/ds/numeric";
import { Breadcrumbs } from "@/components/ds/nav";
import { GameIdField, type GameIdConfig } from "@/components/ds/player-id";
import { Link } from "@/i18n/navigation";
import { useStoreText } from "./copy";
import { useCommerce } from "./i18n";
import { RegionList } from "./meta";
import { PackageOptions, type PackageGroup } from "./options";
import type { Artwork, Region } from "./types";

/**
 * Product details page (top-up): the page's own parts and state. Built on the locked kit (ds/*). Data shapes follow
 * the store API's product response (regions → packages, package groups, checkout fields, steps, FAQs).
 * Styles: src/styles/pdp.css (+ storefront.css for ProductHeader). Nothing here buys, pays or contacts a provider.
 *
 * Here: the data types (PdpProduct), usePurchase (the page's purchase state), StoreHeader (the user's own header
 * design), Banner, HeroBackdrop, ProductChips, ProductHeader (the layout D hero as one component) and PurchaseFlow
 * (Player ID → package → quantity steps, "plain" | "rail" | "cards").
 * Elsewhere: packages → PackageOptions (options.tsx); OrderSummary, BuyBar, QuantityField → purchase.tsx;
 * About, HowTo, Faq, ProductInfo → content.tsx.
 */

/* ------------------------------------------------ Data ------------------------------------------------ */

/** A product's package groups (UC packs, Prime…): PackageOptions groups, each with a title. */
export type PdpGroup = PackageGroup;
export type PdpProduct = {
  name: string;
  category: { name: string; href: string };
  region: string;
  description: string;
  regionNote: string;
  note: string;
  banner: Artwork;
  art: Artwork;
  groups: PdpGroup[];
  steps: string[];
  faqs: { q: string; a: string }[];
  about: string;
  payments: string[];
};

/* ------------------------------------------------ Text ------------------------------------------------ */

const TEXT = {
  ar: {
    type: "شحن مباشر",
    step: (n: number) => `الخطوة ${n}`,
    idTitle: "أدخل معرّف اللاعب",
    pkgTitle: "اختر الباقة",
    qtyTitle: "الكمية",
    qtyLabel: "عدد الباقات",
    qty: {
      decrease: "إنقاص",
      increase: "زيادة",
      limit: "الحد الأقصى 10 في الطلب الواحد.",
    },
    groups: "نوع الباقة",
    packages: "الباقات",
    popular: "الأكثر طلبًا",
    bestValue: "أفضل قيمة",
    out: "نفدت الكمية",
    summary: "ملخص الطلب",
    product: "المنتج",
    pkg: "الباقة",
    unit: "سعر الباقة",
    count: "الكمية",
    total: "الإجمالي",
    none: "اختر باقة لترى الإجمالي",
    buy: "اشترِ الآن",
    pay: "الدفع عبر",
    preview: "معاينة فقط: لا يُرسل أي طلب ولا يتم أي دفع من هذه الصفحة.",
    pick: "اختر باقة أولًا.",
    howTo: "طريقة الشحن",
    faq: "الأسئلة الشائعة",
    about: "عن اللعبة",
    related: "قد يعجبك أيضًا",
    region: "المنطقة",
    id: {
      label: "معرّف اللاعب (Player ID)",
      placeholder: "مثال: 5123456789",
      helper: "أرقام فقط، من 5 إلى 12 رقمًا.",
      invalid: "معرّف غير صحيح: أرقام فقط، من 5 إلى 12 رقمًا.",
      formatOk: "الصيغة صحيحة. راجع الرقم جيدًا قبل الدفع.",
      help: {
        label: "أين أجده؟",
        title: "في ببجي موبايل:",
        steps: [
          "افتح اللعبة واضغط على صورتك الشخصية.",
          "انسخ الرقم الظاهر تحت اسمك.",
        ],
      },
      verify: "تحقق",
      checking: "جارٍ البحث عن الحساب…",
      found: "تم العثور على الحساب",
      notFound: "لم نجد حسابًا بهذا المعرّف.",
      unavailable: "التحقق غير متاح الآن.",
      retry: "إعادة المحاولة",
    },
    header: {
      announce: "اشحن ألعابك المفضلة برقم اللاعب",
      more: "اعرف أكثر",
      search: "ابحث عن لعبة أو بطاقة",
      searchBtn: "بحث",
      track: "تتبع الطلب",
      login: "تسجيل الدخول",
      nav: ["الرئيسية", "المتجر", "التصنيفات"],
    },
  },
  en: {
    type: "Direct top-up",
    step: (n: number) => `Step ${n}`,
    idTitle: "Enter your Player ID",
    pkgTitle: "Choose a package",
    qtyTitle: "Quantity",
    qtyLabel: "Number of packages",
    qty: {
      decrease: "Decrease",
      increase: "Increase",
      limit: "Up to 10 per order.",
    },
    groups: "Package type",
    packages: "Packages",
    popular: "Popular",
    bestValue: "Best value",
    out: "Out of stock",
    summary: "Order summary",
    product: "Product",
    pkg: "Package",
    unit: "Package price",
    count: "Quantity",
    total: "Total",
    none: "Choose a package to see the total",
    buy: "Buy now",
    pay: "Pay with",
    preview: "Preview only: this page sends no order and takes no payment.",
    pick: "Choose a package first.",
    howTo: "How to top up",
    faq: "Questions",
    about: "About the game",
    related: "You may also like",
    region: "Region",
    id: {
      label: "Player ID",
      placeholder: "e.g. 5123456789",
      helper: "Digits only, 5 to 12 of them.",
      invalid: "Invalid ID: digits only, 5 to 12 of them.",
      formatOk:
        "The format is right. Check the number carefully before you pay.",
      help: {
        label: "Where is it?",
        title: "In PUBG Mobile:",
        steps: [
          "Open the game and tap your avatar.",
          "Copy the number under your name.",
        ],
      },
      verify: "Verify",
      checking: "Looking up the account…",
      found: "Account found",
      notFound: "No account with this ID.",
      unavailable: "Lookup is unavailable right now.",
      retry: "Try again",
    },
    header: {
      announce: "Top up your favourite games with your Player ID",
      more: "Learn more",
      search: "Search for a game or card",
      searchBtn: "Search",
      track: "Track order",
      login: "Log in",
      nav: ["Home", "Store", "Categories"],
    },
  },
};
export const usePdpText = () => TEXT[useCommerce().locale];

/** PUBG Mobile's Player ID rules. No account lookup is offered here, so there is no verify button. */
const PUBG_ID: GameIdConfig = {
  charset: "numeric",
  pattern: /^\d{5,12}$/,
  maxLength: 12,
  lookup: false,
};

/* ------------------------------------------------ State ------------------------------------------------ */

export function usePurchase(product: PdpProduct) {
  const [pkgId, setPkgId] = useState<string | undefined>();
  const [qty, setQty] = useState(1);
  const [notice, setNotice] = useState<"preview" | "pick" | null>(null);
  const pkg = product.groups
    .flatMap((g) => g.options)
    .find((p) => p.id === pkgId);
  return {
    pkg,
    pkgId,
    qty,
    total: pkg ? pkg.price * qty : null,
    notice,
    choose: (id: string) => {
      setPkgId(id);
      setNotice(null);
    },
    setQty,
    /** Preview: never sends anything. */
    buy: () => setNotice(pkg ? "preview" : "pick"),
  };
}
export type Purchase = ReturnType<typeof usePurchase>;

/* ------------------------------------------------ Header (the user's approved design) ------------------------------------------------ */

export function StoreHeader() {
  const t = usePdpText().header;
  return (
    <header className="pdp-head">
      <div className="pdp-head__announce">
        <span>{t.announce}</span>
        <span className="pdp-head__more">{t.more}</span>
      </div>
      <div className="pdp-head__bar">
        <div className="pdp-wrap pdp-head__row">
          <span className="pdp-head__logo" dir="ltr">
            <Image
              src="/brand/icon-reversed.png"
              alt=""
              width={277}
              height={203}
              className="pdp-head__icon"
              priority
            />
            <Image
              src="/brand/wordmark-reversed.png"
              alt="GameArc"
              width={496}
              height={57}
              className="pdp-head__word"
              priority
            />
          </span>
          <div className="pdp-head__search" role="search">
            <Search aria-hidden="true" />
            <input type="search" placeholder={t.search} aria-label={t.search} />
            <span className="pdp-head__go">{t.searchBtn}</span>
          </div>
          <div className="pdp-head__actions">
            <span className="pdp-head__track">{t.track}</span>
            <span className="pdp-head__login">{t.login}</span>
          </div>
        </div>
      </div>
      <nav className="pdp-head__nav" aria-label={t.nav[1]}>
        {t.nav.map((n, i) => (
          <span
            key={n}
            className="pdp-head__link"
            data-active={i === 0 || undefined}
          >
            {n}
          </span>
        ))}
      </nav>
    </header>
  );
}

/* ------------------------------------------------ Small parts ------------------------------------------------ */

export function Banner({
  art,
  priority,
}: {
  art: Artwork;
  priority?: boolean;
}) {
  return (
    <figure className="pdp-banner">
      <Image
        src={art.src}
        alt={art.alt}
        width={art.width}
        height={art.height}
        sizes="(min-width: 1280px) 1240px, 100vw"
        priority={priority}
      />
    </figure>
  );
}

/**
 * The banner as the page's own backdrop: full width behind the top of the page, continuing the navy header and fading
 * into the page colour, so the banner and the page read as one surface. Decoration only (aria-hidden); the banner is
 * cropped to fill the width, so nothing that must be read should sit in the banner file itself.
 */
export function HeroBackdrop({ art }: { art: Artwork }) {
  return (
    <div className="pdp-backdrop" aria-hidden="true">
      <Image
        className="pdp-backdrop__img"
        src={art.src}
        alt=""
        fill
        sizes="100vw"
        priority
      />
      <div className="pdp-backdrop__shade" />
    </div>
  );
}

/** The product's facts as small chips: what it is (the approved "شحن مباشر" type badge) and its region. */
export function ProductChips({ product }: { product: PdpProduct }) {
  const t = usePdpText();
  return (
    <ul className="pdp-chips">
      <li className="pdp-chip" data-kind="type">
        <Zap aria-hidden="true" />
        {t.type}
      </li>
      <li className="pdp-chip">
        <Globe2 aria-hidden="true" />
        <span className="ds-sr">{t.region}: </span>
        {product.region}
      </li>
      <li className="pdp-chip" data-kind="cat">
        {product.category.name}
      </li>
    </ul>
  );
}

/** A numbered step heading, used by the purchase flow. */
function StepHead({
  n,
  title,
  aside,
}: {
  n: number;
  title: string;
  aside?: ReactNode;
}) {
  const t = usePdpText();
  return (
    <div className="pdp-step__head">
      <span className="pdp-step__n" aria-hidden="true">
        {n}
      </span>
      <h2 className="pdp-step__title">
        <span className="ds-sr">{t.step(n)}: </span>
        {title}
      </h2>
      {aside}
    </div>
  );
}

/* ------------------------------------------------ Purchase flow ------------------------------------------------ */

/** Step 1 (Player ID), step 2 (package) and step 3 (quantity). "rail" joins the step numbers with a line. */
export function PurchaseFlow({
  product,
  purchase,
  variant = "plain",
  columns,
  tiles,
}: {
  product: PdpProduct;
  purchase: Purchase;
  variant?: "plain" | "rail" | "cards";
  columns?: "wide";
  tiles?: "row" | "stack";
}) {
  const t = usePdpText();
  return (
    <div className="pdp-flow" data-variant={variant}>
      <section className="pdp-step">
        <StepHead n={1} title={t.idTitle} />
        <div className="pdp-step__body">
          <GameIdField texts={t.id} config={PUBG_ID} />
          <Alert tone="warning" title={product.note} className="pdp-note" />
        </div>
      </section>
      <section className="pdp-step">
        <StepHead n={2} title={t.pkgTitle} />
        <div className="pdp-step__body">
          <PackageOptions
            variant={tiles === "stack" ? "amount" : "amount-row"}
            label={t.pkgTitle}
            groups={product.groups}
            value={purchase.pkgId}
            onValueChange={purchase.choose}
            wide={columns === "wide"}
          />
        </div>
      </section>
      <section className="pdp-step">
        <StepHead n={3} title={t.qtyTitle} />
        <div className="pdp-step__body pdp-step__qty">
          <QuantityStepper
            label={t.qtyLabel}
            min={1}
            max={10}
            defaultValue={1}
            texts={t.qty}
            onValueChange={purchase.setQty}
          />
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------ Product header ------------------------------------------------ */

/**
 * The product page header: the approved layout D hero (banner backdrop, artwork, breadcrumbs, name, fact chips,
 * description, region note) as one component. Without a banner it sits on the light page with the same parts.
 */
export function ProductHeader({
  kind,
  name,
  art,
  banner,
  crumbs,
  crumbsLabel,
  crumbsMore,
  category,
  regions,
  lead,
  note,
}: {
  kind: "topup" | "gift";
  name: string;
  art: Artwork | null;
  banner?: Artwork | null;
  crumbs: { label: string; href?: string }[];
  crumbsLabel: string;
  crumbsMore: string;
  category?: { name: string; href: string };
  regions: Region[];
  lead?: string;
  note?: string;
}) {
  const x = useStoreText();
  return (
    <header
      className={banner ? "sf-ph pdp-d__hero" : "sf-ph"}
      data-tone={banner ? "banner" : "plain"}
      data-kind={kind}
    >
      {banner ? <HeroBackdrop art={banner} /> : null}
      <div className="sf-ph__in">
        <div className="sf-ph__art">
          {art ? (
            <Image
              className="sf-ph__img"
              src={art.src}
              alt={art.alt}
              width={art.width}
              height={art.height}
              sizes="(min-width: 1024px) 200px, 104px"
              priority
            />
          ) : (
            <span className="sf-ph__none" aria-hidden="true">
              {kind === "gift" ? <Gift /> : <Zap />}
            </span>
          )}
        </div>
        <Breadcrumbs
          label={crumbsLabel}
          moreLabel={crumbsMore}
          items={crumbs}
        />
        <h1 className="pdp-title sf-ph__title" dir="auto">
          {name}
        </h1>
        <ul className="pdp-chips sf-ph__chips">
          <li className="pdp-chip" data-kind="type">
            {kind === "gift" ? (
              <Gift aria-hidden="true" />
            ) : (
              <Zap aria-hidden="true" />
            )}
            {kind === "gift" ? x.gift : x.topup}
          </li>
          {regions.length ? (
            <li className="pdp-chip">
              <span className="ds-sr">{x.region}: </span>
              <RegionList regions={regions} variant="summary" />
            </li>
          ) : null}
          {category ? (
            <li className="pdp-chip" data-kind="cat">
              <Link href={category.href}>{category.name}</Link>
            </li>
          ) : null}
        </ul>
        {lead ? (
          <p className="pdp-lead sf-ph__lead" dir="auto">
            {lead}
          </p>
        ) : null}
        {note ? (
          <p className="pdp-region sf-ph__note">
            <Info aria-hidden="true" />
            {note}
          </p>
        ) : null}
      </div>
    </header>
  );
}
