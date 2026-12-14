"use client";

import { Info } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { About, Faq, HowTo } from "@/components/commerce/content";
import { CommerceProvider } from "@/components/commerce/i18n";
import {
  Banner,
  HeroBackdrop,
  ProductChips,
  PurchaseFlow,
  StoreHeader,
  usePdpText,
  usePurchase,
  type PdpProduct,
} from "@/components/commerce/pdp";
import { ProductArt } from "@/components/commerce/product-art";
import { ProductCard } from "@/components/commerce/product-card";
import { BuyBar, OrderSummary } from "@/components/commerce/purchase";
import { Breadcrumbs } from "@/components/ds/nav";
import { DsRoot } from "@/components/ds/root";
import { Tabs } from "@/components/ds/tabs";
import { Link } from "@/i18n/navigation";
import { getPdpData } from "./_data";

type Data = ReturnType<typeof getPdpData>;
const LAYOUTS = ["d", "a", "b", "c"] as const;
type Layout = (typeof LAYOUTS)[number];

/* ------------------------------------------------ Shared bits ------------------------------------------------ */

function Crumbs({ data }: { data: Data }) {
  const { L, product } = data;
  return (
    <Breadcrumbs
      label={L("مسار الصفحة", "Breadcrumb")}
      moreLabel={L("عرض المسار كاملًا", "Show the full path")}
      items={[
        { label: L("الرئيسية", "Home"), href: "/" },
        { label: L("المتجر", "Store"), href: "/store" },
        { label: product.category.name, href: product.category.href },
        { label: product.name },
      ]}
    />
  );
}

function Art({
  product,
  className,
}: {
  product: PdpProduct;
  className: string;
}) {
  return (
    <div className={className}>
      <ProductArt
        src={product.art.src}
        alt={product.art.alt}
        width={product.art.width}
        height={product.art.height}
        sizes="(min-width: 1024px) 400px, 180px"
        priority
      />
    </div>
  );
}

function RegionNote({ text }: { text: string }) {
  return (
    <p className="pdp-region">
      <Info aria-hidden="true" />
      {text}
    </p>
  );
}

function Related({ data }: { data: Data }) {
  const t = usePdpText();
  return (
    <section className="pdp-related">
      <h2 className="pdp-h2">{t.related}</h2>
      <div className="cc">
        <ul className="cc__grid">
          {data.related.map((r) => (
            <li key={r.item.id}>
              <ProductCard
                product={r.item}
                sizes="(min-width: 1024px) 220px, 45vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------ A: banner hero, flow beside a sticky summary ------------------------------------------------ */

function LayoutA({ data }: { data: Data }) {
  const { product } = data;
  const purchase = usePurchase(product);
  return (
    <div className="pdp" data-bar="">
      <main className="pdp-wrap pdp-a">
        <div className="pdp-a__top">
          <Crumbs data={data} />
          <Banner art={product.banner} priority />
          <div className="pdp-a__id">
            <Art product={product} className="pdp-a__art" />
            <div className="pdp-a__titles">
              <ProductChips product={product} />
              <h1 className="pdp-title">{product.name}</h1>
            </div>
          </div>
          <p className="pdp-lead">{product.description}</p>
          <RegionNote text={product.regionNote} />
        </div>
        <div className="pdp-a__cols">
          <PurchaseFlow product={product} purchase={purchase} variant="cards" />
          <aside className="pdp-a__aside">
            <OrderSummary product={product} purchase={purchase} />
          </aside>
        </div>
        <div className="pdp-a__info">
          <HowTo steps={product.steps} />
          <Faq faqs={product.faqs} />
        </div>
        <About text={product.about} />
        <Related data={data} />
      </main>
      <BuyBar purchase={purchase} />
    </div>
  );
}

/* ------------------------------------------------ B: art showcase beside a purchase panel ------------------------------------------------ */

function LayoutB({ data }: { data: Data }) {
  const { product } = data;
  const purchase = usePurchase(product);
  return (
    <div className="pdp" data-bar="">
      <main className="pdp-wrap pdp-b">
        <Crumbs data={data} />
        <div className="pdp-b__cols">
          <div className="pdp-b__show">
            <Art product={product} className="pdp-b__art" />
            <ProductChips product={product} />
            <h1 className="pdp-title">{product.name}</h1>
            <p className="pdp-lead">{product.description}</p>
            <RegionNote text={product.regionNote} />
          </div>
          <div className="pdp-b__panel">
            <PurchaseFlow
              product={product}
              purchase={purchase}
              variant="cards"
            />
            <OrderSummary product={product} purchase={purchase} />
          </div>
        </div>
        <div className="pdp-b__about">
          <Banner art={product.banner} />
          <About text={product.about} />
        </div>
        <div className="pdp-b__info">
          <HowTo steps={product.steps} />
          <Faq faqs={product.faqs} />
        </div>
        <Related data={data} />
      </main>
      <BuyBar purchase={purchase} />
    </div>
  );
}

/* ------------------------------------------------ C: guided, one column, bar always pinned ------------------------------------------------ */

function LayoutC({ data }: { data: Data }) {
  const { product, L } = data;
  const t = usePdpText();
  const purchase = usePurchase(product);
  return (
    <div className="pdp" data-bar="always">
      <main className="pdp-wrap pdp-c">
        <Crumbs data={data} />
        <Banner art={product.banner} priority />
        <div className="pdp-c__col">
          <div className="pdp-c__id">
            <Art product={product} className="pdp-c__art" />
            <div className="pdp-c__titles">
              <ProductChips product={product} />
              <h1 className="pdp-title">{product.name}</h1>
            </div>
          </div>
          <p className="pdp-lead">{product.description}</p>
          <RegionNote text={product.regionNote} />
          <div className="pdp-c__panel">
            <PurchaseFlow
              product={product}
              purchase={purchase}
              variant="rail"
            />
          </div>
          <Tabs
            label={L("معلومات المنتج", "Product information")}
            defaultValue="how"
            moreLabels={{
              start: L("تبويبات سابقة", "Previous tabs"),
              end: L("تبويبات تالية", "More tabs"),
            }}
            items={[
              {
                value: "how",
                label: t.howTo,
                content: <HowTo steps={product.steps} heading={false} />,
              },
              {
                value: "faq",
                label: t.faq,
                content: <Faq faqs={product.faqs} heading={false} />,
              },
              {
                value: "about",
                label: t.about,
                content: <About text={product.about} heading={false} />,
              },
            ]}
          />
        </div>
        <Related data={data} />
      </main>
      <BuyBar purchase={purchase} always />
    </div>
  );
}

/* ------------------------------------------------ D: the banner as the page's backdrop ------------------------------------------------ */

function LayoutD({ data }: { data: Data }) {
  const { product, L } = data;
  const t = usePdpText();
  const purchase = usePurchase(product);
  return (
    <div className="pdp" data-bar="">
      <main>
        <section className="pdp-d__hero">
          <HeroBackdrop art={product.banner} />
          <div className="pdp-wrap pdp-d__in">
            <div className="pdp-d__side">
              <Image
                className="pdp-d__art"
                src={product.art.src}
                alt={product.art.alt}
                width={product.art.width}
                height={product.art.height}
                sizes="(min-width: 1024px) 340px, 120px"
                priority
              />
              <OrderSummary product={product} purchase={purchase} />
            </div>
            <div className="pdp-d__main">
              <div className="pdp-d__titles">
                <Crumbs data={data} />
                <h1 className="pdp-title">{product.name}</h1>
                <ProductChips product={product} />
                <p className="pdp-lead">{product.description}</p>
                <RegionNote text={product.regionNote} />
              </div>
              <PurchaseFlow
                product={product}
                purchase={purchase}
                variant="cards"
                tiles="stack"
                columns="wide"
              />
            </div>
          </div>
        </section>
        <div className="pdp-wrap pdp-d__below">
          <div className="pdp-d__tabs">
            <Tabs
              label={L("معلومات المنتج", "Product information")}
              defaultValue="about"
              moreLabels={{
                start: L("تبويبات سابقة", "Previous tabs"),
                end: L("تبويبات تالية", "More tabs"),
              }}
              items={[
                {
                  value: "about",
                  label: t.about,
                  content: <About text={product.about} heading={false} />,
                },
                {
                  value: "how",
                  label: t.howTo,
                  content: <HowTo steps={product.steps} heading={false} />,
                },
                {
                  value: "faq",
                  label: t.faq,
                  content: <Faq faqs={product.faqs} heading={false} />,
                },
              ]}
            />
          </div>
          <Related data={data} />
        </div>
      </main>
      <BuyBar purchase={purchase} />
    </div>
  );
}

/* ------------------------------------------------ Review page ------------------------------------------------ */

export function ProductReview({ locale }: { locale: string }) {
  const en = locale === "en";
  const dir = en ? "ltr" : "rtl";
  const data = getPdpData(locale);
  const { L } = data;
  const [layout, setLayout] = useState<Layout>("d");
  const names: Record<Layout, string> = {
    d: L("د: البانر خلفية للصفحة", "D: Banner as the page backdrop"),
    a: L("أ: البانر في الأعلى", "A: Banner on top"),
    b: L("ب: صورة المنتج بجانب الشراء", "B: Product art beside the purchase"),
    c: L("ج: خطوات في عمود واحد", "C: Guided, one column"),
  };
  return (
    <CommerceProvider locale={locale}>
      <DsRoot dir={dir} lang={en ? "en" : "ar"}>
        <div className="pdp-review-bar">
          <div className="pdp-wrap pdp-review-bar__in">
            <span className="pdp-review-bar__t">
              {L(
                "معاينة داخلية: صفحة منتج الشحن (ببجي موبايل)",
                "Internal preview: top-up product page (PUBG Mobile)",
              )}
            </span>
            <div
              className="pdp-review-bar__opts"
              role="group"
              aria-label={L("التصميم", "Layout")}
            >
              {LAYOUTS.map((k) => (
                <button
                  key={k}
                  type="button"
                  className="ds-btn"
                  data-size="sm"
                  data-variant={layout === k ? "secondary" : "outline"}
                  aria-pressed={layout === k}
                  onClick={() => setLayout(k)}
                >
                  {names[k]}
                </button>
              ))}
            </div>
            <Link
              href="/product-review"
              locale={en ? "ar" : "en"}
              className="pdp-review-bar__lang"
            >
              {en ? "العربية" : "English"}
            </Link>
          </div>
        </div>
        <StoreHeader />
        {layout === "d" ? (
          <LayoutD key="d" data={data} />
        ) : layout === "a" ? (
          <LayoutA key="a" data={data} />
        ) : layout === "b" ? (
          <LayoutB key="b" data={data} />
        ) : (
          <LayoutC key="c" data={data} />
        )}
      </DsRoot>
    </CommerceProvider>
  );
}
