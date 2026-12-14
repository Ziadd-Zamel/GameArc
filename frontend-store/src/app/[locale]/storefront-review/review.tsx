"use client";

import {
  Castle,
  Crosshair,
  Dice5,
  Gift,
  LayoutGrid,
  Shield,
  Smile,
  Sparkles,
  Swords,
  Tent,
  Timer,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import {
  CampaignPair,
  HeroCarousel,
  PromoBanner,
} from "@/components/commerce/banner";
import { CatalogueBrowser } from "@/components/commerce/catalogue-browser";
import { CategoryCard } from "@/components/commerce/category-card";
import { ProductInfo } from "@/components/commerce/content";
import { CommerceProvider, formatNumber } from "@/components/commerce/i18n";
import { PackageOptions } from "@/components/commerce/options";
import { ProductHeader, type Purchase } from "@/components/commerce/pdp";
import { ProductCard as Card } from "@/components/commerce/product-card";
import { ProductRow } from "@/components/commerce/product-row";
import {
  BuyBar,
  OrderSummary,
  QuantityField,
} from "@/components/commerce/purchase";
import { SearchResultList } from "@/components/commerce/search";
import { Rail, RailArrows, SectionHeader } from "@/components/commerce/section";
import {
  Shortcut,
  ShortcutRail,
  ShortcutRailSkeleton,
  type ShortcutItem,
} from "@/components/commerce/shortcut";
import type {
  CatalogueProduct,
  PackageOption,
} from "@/components/commerce/types";
import { Chip, ChipGroup } from "@/components/ds/badge";
import { PanelPreview } from "@/components/ds/dialog";
import { SearchField } from "@/components/ds/field";
import { normalizeText } from "@/components/ds/picker";
import { DsRoot } from "@/components/ds/root";
import { SelectOpenPreview } from "@/components/ds/select";
import { Link } from "@/i18n/navigation";
import { Devices, Section, State, States } from "../options-review/_frame";
import { getStorefrontData, type StorefrontData } from "./_data";

type D = { data: StorefrontData };

/* ------------------------------------------------ Shared bits ------------------------------------------------ */

const CATEGORY_ICON: Record<string, ReactNode> = {
  "battle-royale": <Shield aria-hidden="true" />,
  shooters: <Crosshair aria-hidden="true" />,
  moba: <Swords aria-hidden="true" />,
  "gacha-anime": <Sparkles aria-hidden="true" />,
  survival: <Tent aria-hidden="true" />,
  strategy: <Castle aria-hidden="true" />,
  "quick-competitive": <Timer aria-hidden="true" />,
  "board-games": <Dice5 aria-hidden="true" />,
  casual: <Smile aria-hidden="true" />,
  "gift-cards": <Gift aria-hidden="true" />,
};

function ProductCard({ product }: D & { product: CatalogueProduct }) {
  return <Card product={product} sizes="(min-width: 1024px) 200px, 45vw" />;
}

/** A package from the option cards, in the shape the approved summary and buy bar read. */
const toPdp = (p: PackageOption): PackageOption => ({
  ...p,
  name: p.units ? `${formatNumber(p.units)} ${p.unit ?? ""}`.trim() : p.name,
});

/** Preview state for the summary and buy bar: same shape as the product page's own purchase state. */
function usePreviewPurchase(
  packages: PackageOption[],
  initial?: { id?: string; qty?: number },
) {
  const [pkgId, setPkgId] = useState<string | undefined>(initial?.id);
  const [qty, setQty] = useState(initial?.qty ?? 1);
  const [notice, setNotice] = useState<"preview" | "pick" | null>(null);
  const found = packages.find((p) => p.id === pkgId);
  const pkg = found ? toPdp(found) : undefined;
  const purchase: Purchase = {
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
    buy: () => setNotice(pkg ? "preview" : "pick"),
  };
  return purchase;
}

/** A purchase frozen in one state, for the state grid. */
const frozen = (
  pkg: PackageOption | undefined,
  qty: number,
  notice: Purchase["notice"] = null,
): Purchase => ({
  pkg,
  pkgId: pkg?.id,
  qty,
  total: pkg ? pkg.price * qty : null,
  notice,
  choose: () => {},
  setQty: () => {},
  buy: () => {},
});

/* ------------------------------------------------ 1. Shortcuts ------------------------------------------------ */

function ShortcutsSection({ data }: D) {
  const { L, games, longGame, categories } = data;
  const cats: ShortcutItem[] = categories.map((c) => ({
    id: c.slug,
    name: c.name,
    href: c.href,
    art: null,
    icon: CATEGORY_ICON[c.slug] ?? <LayoutGrid aria-hidden="true" />,
  }));
  const [selected, setSelected] = useState("battle-royale");
  const sample = games[0];
  const demo = (size: 64 | 80) => (
    <div className="rv-stack">
      <SectionHeader
        title={L("ألعاب مشهورة", "Popular games")}
        viewAll={{ href: "/store" }}
        level={3}
      />
      <ShortcutRail
        items={games}
        label={L("ألعاب مشهورة", "Popular games")}
        size={size}
      />
      <SectionHeader
        title={L("تصفح التصنيفات", "Browse categories")}
        level={3}
      />
      <ShortcutRail
        items={cats}
        label={L("التصنيفات", "Categories")}
        size={size}
        selectedId={selected}
      />
      <ChipGroup label={L("للتجربة", "Try it")} className="rv-try">
        {cats.slice(0, 4).map((c) => (
          <Chip
            key={c.id}
            selected={selected === c.id}
            onSelectedChange={() => setSelected(c.id)}
          >
            {c.name}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  );
  return (
    <Section
      n={1}
      title={L(
        "اختصارات الألعاب والتصنيفات الدائرية",
        "Circular game and category shortcuts",
      )}
      lead={L(
        "المكوّن الموجود (Shortcut) بالمعالجة المحايدة: صورة مربعة في دائرة، الاسم تحته على سطرين كحد أقصى، والعنصر كله رابط واحد. أُضيف له: أيقونة من مكتبة الأيقونات للتصنيفات بدل الأحرف، وهيكل تحميل بنفس المقاس، وحالة الضغط.",
        "The existing Shortcut with the neutral outline: square art in a circle, the name under it on up to two lines, the whole item one link. Added: a kit icon for categories instead of initials, a same-size loading skeleton and a pressed state.",
      )}
      data={L(
        "حقيقي: أسماء الألعاب والتصنيفات وأيقونات ببجي وفالورانت وإيج أوف إمباير. صورة فري فاير في الكتالوج مؤقتة، ولا توجد أيقونات مربعة لعلامات بطاقات الهدايا بعد، فتظهر الأحرف الأولى. صور التصنيفات 4:5 لا تُقص إلى دائرة، لذلك تستخدم التصنيفات أيقونات.",
        "Real: game and category names and the PUBG, Valorant and Age of Empires icons. Free Fire's catalogue picture is a placeholder and gift card brands have no square icons yet, so they show initials. The 4:5 category covers are never cropped to a circle, so categories use icons.",
      )}
    >
      <Devices L={L} desktop={demo(80)} phone={demo(64)} />
      <States L={L}>
        <State name={L("عادي", "Default")}>
          <Shortcut item={sample} />
        </State>
        <State name={L("مرور المؤشر", "Hover")}>
          <Shortcut item={sample} force="hover" />
        </State>
        <State name={L("تركيز لوحة المفاتيح", "Keyboard focus")}>
          <Shortcut item={sample} force="focus" />
        </State>
        <State name={L("محدد (مرشّح)", "Selected (as a filter)")}>
          <Shortcut item={cats[0]} selected />
        </State>
        <State name={L("بلا صورة", "No artwork")}>
          <Shortcut item={games[4]} />
        </State>
        <State name={L("اسم طويل", "Long name")}>
          <Shortcut item={longGame} />
        </State>
        <State name={L("تحميل (نفس المقاس)", "Loading (same size)")} wide>
          <ShortcutRailSkeleton
            count={6}
            label={L("جارٍ تحميل الألعاب", "Loading games")}
          />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 2. Section headings ------------------------------------------------ */

function HeadingsSection({ data }: D) {
  const { L } = data;
  const arrows = (
    <RailArrows
      edges={{ start: true, end: false }}
      prev={() => {}}
      next={() => {}}
      label={L("شحن الألعاب", "Game top-ups")}
    />
  );
  const set = (
    <div className="rv-stack" data-gap="lg">
      <SectionHeader
        title={L("شحن الألعاب", "Game top-ups")}
        viewAll={{ href: "/store" }}
        arrows={arrows}
      />
      <SectionHeader
        title={L("بطاقات الهدايا", "Gift cards")}
        subtitle={L(
          "بطاقات رقمية تصلك على صفحة الطلب",
          "Digital cards delivered to your order page",
        )}
        count={12}
        viewAll={{ href: "/categories/gift-cards" }}
      />
      <SectionHeader
        kicker={L("هذا الأسبوع", "This week")}
        title={L("الأكثر طلبًا", "Most popular")}
        featured
        viewAll={{ href: "/store" }}
      />
    </div>
  );
  return (
    <Section
      n={2}
      title={L(
        "عناوين الأقسام مع «عرض الكل»",
        "Section headings with “View all”",
      )}
      lead={L(
        "المكوّن الموجود (SectionHeader): العنوان بخط Changa، ثم وصف اختياري وعدد المنتجات. «عرض الكل» زر نصي من مكتبة الأزرار بسهم يتبع اتجاه القراءة، وأسهم الشريط أزرار أيقونية محددة. العنوان يلتف ولا يُقص.",
        "The existing SectionHeader: the title in Changa, then an optional description and product count. “View all” is the kit's text button with an arrow that follows the reading direction; rail arrows are the kit's outline icon buttons. Titles wrap, never cut.",
      )}
      data={L(
        "حقيقي: عدد بطاقات الهدايا (12). «هذا الأسبوع» نص مثال.",
        "Real: the gift card count (12). “This week” is sample wording.",
      )}
    >
      <Devices L={L} desktop={set} phone={set} />
      <States L={L}>
        <State name={L("عنوان فقط", "Title only")}>
          <SectionHeader title={L("أضيف حديثًا", "Just added")} />
        </State>
        <State name={L("مع عرض الكل", "With View all")}>
          <SectionHeader
            title={L("أضيف حديثًا", "Just added")}
            viewAll={{ href: "/store" }}
          />
        </State>
        <State name={L("أسهم الشريط: البداية", "Rail arrows: at the start")}>
          <SectionHeader
            title={L("شحن الألعاب", "Game top-ups")}
            arrows={arrows}
          />
        </State>
        <State
          name={L("أسهم الشريط: في المنتصف", "Rail arrows: in the middle")}
        >
          <SectionHeader
            title={L("شحن الألعاب", "Game top-ups")}
            arrows={
              <RailArrows
                edges={{ start: false, end: false }}
                prev={() => {}}
                next={() => {}}
                label="—"
              />
            }
          />
        </State>
        <State
          name={L("عنوان طويل", "Long title")}
          sim={L("محاكاة", "Simulated")}
        >
          <SectionHeader
            title={L(
              "بطاقات الهدايا الرقمية لمتاجر الألعاب والتطبيقات والاشتراكات",
              "Digital gift cards for game stores, apps and subscriptions",
            )}
            subtitle={L(
              "بلايستيشن وإكس بوكس وستيم وآبل وجوجل بلاي",
              "PlayStation, Xbox, Steam, Apple and Google Play",
            )}
            viewAll={{ href: "/categories/gift-cards" }}
          />
        </State>
        <State name={L("عنوان فرعي (h3)", "Subheading (h3)")}>
          <SectionHeader title={L("الأسئلة الشائعة", "FAQ")} level={3} />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 3. Carousels ------------------------------------------------ */

function CardRailSkeleton({ label }: { label: string }) {
  return (
    <div className="cm-cq" role="status" aria-label={label}>
      <ul className="cm-rail" data-kind="topup" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <li key={i} className="rv-cardskel">
            <span className="ds-skel rv-cardskel__tile" />
            <span className="ds-skel" style={{ width: "80%", height: 14 }} />
            <span className="ds-skel" style={{ width: "50%", height: 12 }} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function CarouselsSection({ data }: D) {
  const { L, topups, gifts, genres } = data;
  const rails = (
    <div className="rv-stack" data-gap="lg">
      <section aria-label={L("شحن الألعاب", "Game top-ups")}>
        <Rail
          kind="topup"
          label={L("شحن الألعاب", "Game top-ups")}
          header={(arrows) => (
            <SectionHeader
              title={L("شحن الألعاب", "Game top-ups")}
              viewAll={{ href: "/store" }}
              arrows={arrows}
            />
          )}
        >
          {[...topups, ...gifts].map((p) => (
            <li key={p.id}>
              <ProductCard data={data} product={p} />
            </li>
          ))}
        </Rail>
      </section>
      <section aria-label={L("التصنيفات", "Categories")}>
        <Rail
          kind="category"
          label={L("التصنيفات", "Categories")}
          header={(arrows) => (
            <SectionHeader
              title={L("التصنيفات", "Categories")}
              arrows={arrows}
            />
          )}
        >
          {genres.map((g) => (
            <li key={g.slug}>
              <CategoryCard
                category={g}
                countLabel={(n) => L(`${n} منتجات`, `${n} products`)}
                sizes="200px"
              />
            </li>
          ))}
        </Rail>
      </section>
    </div>
  );
  return (
    <Section
      n={3}
      title={L(
        "شرائط المنتجات وأزرار التنقل",
        "Product carousels and navigation controls",
      )}
      lead={L(
        "المكوّن الموجود (Rail) مع البطاقات المعتمدة كما هي: تمرير أصلي بالسحب وعجلة الفأرة ولوحة المفاتيح، يبدأ من اليمين في العربية، والسهم «التالي» يحرك لليسار. الأسهم في العنوان وتتعطل عند الطرفين. لا يوجد تشغيل تلقائي.",
        "The existing Rail with the approved cards unchanged: native scrolling by swipe, wheel and keyboard, starting on the right in Arabic, where “next” moves left. The arrows sit in the heading and disable at either end. No autoplay.",
      )}
      data={L(
        "حقيقي: الأسماء والصور وأسعار الشحن. المنتجات ذات الصور المؤقتة في الكتالوج (فري فاير، دلتا فورس، مارفل رايفلز) غير معروضة. بطاقتا بلايستيشن 20$ وآبل 25$ تصميمك النهائي، وسعرهما بالجنيه محاكاة.",
        "Real: names, artwork and top-up prices. Products whose catalogue pictures are placeholders (Free Fire, Delta Force, Marvel Rivals) are left out. The PlayStation $20 and Apple $25 cards are your finished designs; their EGP prices are simulated.",
      )}
    >
      <Devices L={L} desktop={rails} phone={rails} />
      <States L={L}>
        <State name={L("تحميل (نفس المقاس)", "Loading (same size)")} wide>
          <CardRailSkeleton
            label={L("جارٍ تحميل المنتجات", "Loading products")}
          />
        </State>
        <State
          name={L(
            "الأسهم: البداية، المنتصف، النهاية",
            "Arrows: start, middle, end",
          )}
        >
          <div className="rv-row">
            <RailArrows
              edges={{ start: true, end: false }}
              prev={() => {}}
              next={() => {}}
              label="1"
            />
            <RailArrows
              edges={{ start: false, end: false }}
              prev={() => {}}
              next={() => {}}
              label="2"
            />
            <RailArrows
              edges={{ start: false, end: true }}
              prev={() => {}}
              next={() => {}}
              label="3"
            />
          </div>
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 4. Banners ------------------------------------------------ */

function BannersSection({ data }: D) {
  const { L, banners } = data;
  const slides = [
    {
      id: "pubg",
      art: { desktop: banners.pubg },
      href: "/products/pubg-mobile",
    },
    // Only one real banner exists so far: the second slide repeats it to show the controls.
    {
      id: "pubg-2",
      art: { desktop: banners.pubg },
      href: "/products/pubg-mobile",
    },
  ];
  const promo = (
    <PromoBanner
      art={{ desktop: banners.pubg }}
      kicker={L("ببجي موبايل", "PUBG Mobile")}
      title={L("اشحن شداتك برقم اللاعب", "Top up your UC with your Player ID")}
      text={L(
        "بدون كلمة مرور. اختر الباقة وادفع بالمحفظة أو إنستاباي.",
        "No password. Choose a package and pay with a wallet or InstaPay.",
      )}
      cta={L("اشحن الآن", "Top up now")}
      href="/products/pubg-mobile"
    />
  );
  const set = (
    <div className="rv-stack" data-gap="lg">
      <HeroCarousel slides={slides} label={L("العروض", "Featured")} />
      {promo}
    </div>
  );
  return (
    <Section
      n={4}
      title={L(
        "البانرات الترويجية والسلايدر الرئيسي",
        "Promotional banners and hero sliders",
      )}
      lead={L(
        "المكوّنات الموجودة: السلايدر (بلا تشغيل تلقائي، سحب، أسهم ونقاط) والبانر النصي (العنوان والزر على لوحة كحلية بجانب الصورة، لا فوقها). الصورة لا تُقص: صورة الموبايل ملف منفصل 800×800، وبدونها يعرض الهاتف صورة سطح المكتب كاملة.",
        "The existing components: the hero slider (no autoplay; swipe, arrows and dots) and the text banner (heading and button on a navy panel beside the art, never over it). Art is never cropped: the phone image is a separate 800×800 file, and without one, phones show the desktop image whole.",
      )}
      data={L(
        "حقيقي: بانر ببجي موبايل، وهو البانر الحقيقي الوحيد حتى الآن، لذلك تكرره الشريحة الثانية. لا توجد صور موبايل 800×800 بعد. نص البانر النصي مأخوذ من وصف المنتج في الكتالوج.",
        "Real: the PUBG Mobile banner, the only real banner so far, so the second slide repeats it. No 800×800 phone images exist yet. The text banner's words come from the product's catalogue description.",
      )}
    >
      <Devices L={L} desktop={set} phone={set} />
      <States L={L}>
        <State name={L("شريحة واحدة (بلا أزرار)", "One slide (no controls)")}>
          <HeroCarousel
            slides={slides.slice(0, 1)}
            label={L("العروض", "Featured")}
          />
        </State>
        <State name={L("بانران متجاوران", "Two banners side by side")}>
          <CampaignPair items={slides} />
        </State>
        <State name={L("تحميل (نفس النسبة)", "Loading (same ratio)")}>
          <span
            className="ds-skel rv-bannerskel"
            role="status"
            aria-label={L("جارٍ التحميل", "Loading")}
          />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 5. Search results ------------------------------------------------ */

function SearchDemo({ data }: D) {
  const { L, all, popular } = data;
  const [q, setQ] = useState("ببجي");
  const query = q.trim();
  const results = useMemo(
    () =>
      query
        ? all.filter((p) =>
            normalizeText(p.name).includes(normalizeText(query)),
          )
        : [],
    [all, query],
  );
  return (
    <div className="rv-stack">
      <SearchField
        label={L("ابحث عن لعبة أو بطاقة", "Search for a game or card")}
        placeholder={L("ابحث عن لعبة أو بطاقة", "Search for a game or card")}
        clearLabel={L("مسح", "Clear")}
        defaultValue={q}
        onValueChange={setQ}
      />
      {query ? (
        <SearchResultList products={results} query={query} />
      ) : (
        <ChipGroup label={L("الأكثر بحثًا", "Popular searches")}>
          {popular.map((p) => (
            <Chip key={p} onSelectedChange={() => setQ(p)}>
              {p}
            </Chip>
          ))}
        </ChipGroup>
      )}
    </div>
  );
}

function SearchSection({ data }: D) {
  const { L, p, all } = data;
  const sim = L("محاكاة", "Simulated");
  const ps = all.find((x) => x.id === "ps-20-us")!;
  return (
    <Section
      n={5}
      title={L("عناصر نتائج البحث", "Search result items")}
      lead={L(
        "صف واحد لكل منتج: الصورة كاملة بنسبتها (3:4 للشحن، 5:7 للبطاقات)، الاسم مع تمييز الجزء المطابق، النوع والمنطقة، ثم السعر الابتدائي. الصف كله رابط واحد. الحقل هو حقل البحث المعتمد، والنتائج تتحدث أثناء الكتابة. جرّب «فري» أو «xyz».",
        "One row per product: the artwork whole at its ratio (3:4 for top-ups, 5:7 for cards), the name with the matched part marked, what it is and where it works, then the starting price. The whole row is one link. The field is the approved search field, and results update as you type. Try “free” or “xyz”.",
      )}
      data={L(
        "حقيقي: الأسماء والصور والمناطق وأسعار الشحن. الحالات المعلّمة «محاكاة» أمثلة.",
        "Real: names, artwork, regions and top-up prices. States marked “Simulated” are examples.",
      )}
    >
      <Devices
        L={L}
        desktop={<SearchDemo data={data} />}
        phone={<SearchDemo data={data} />}
      />
      <States L={L}>
        <State name={L("عادي", "Default")}>
          <ul className="sf-srlist">
            <ProductRow product={p.pubg} />
          </ul>
        </State>
        <State name={L("مرور المؤشر", "Hover")}>
          <ul className="sf-srlist">
            <ProductRow product={p.pubg} force="hover" />
          </ul>
        </State>
        <State name={L("تركيز لوحة المفاتيح", "Keyboard focus")}>
          <ul className="sf-srlist">
            <ProductRow product={p.pubg} force="focus" />
          </ul>
        </State>
        <State name={L("ضغط", "Pressed")}>
          <ul className="sf-srlist">
            <ProductRow product={p.pubg} force="pressed" />
          </ul>
        </State>
        <State name={L("بطاقة هدايا بسعر واحد", "Gift card with one price")}>
          <ul className="sf-srlist">
            <ProductRow product={ps} query={L("بلايستيشن", "PlayStation")} />
          </ul>
        </State>
        <State name={L("عدة مناطق", "Several regions")}>
          <ul className="sf-srlist">
            <ProductRow product={p.valorant} />
          </ul>
        </State>
        <State name={L("بخصم", "Discounted")} sim={sim}>
          <ul className="sf-srlist">
            <ProductRow
              product={{ ...data.topups[1], fromPrice: 45, compareAtPrice: 50 }}
            />
          </ul>
        </State>
        <State name={L("غير متاح حاليًا", "Unavailable")} sim={sim}>
          <ul className="sf-srlist">
            <ProductRow product={{ ...p.aoe, fromPrice: null }} />
          </ul>
        </State>
        <State name={L("اسم طويل", "Long name")} sim={sim}>
          <ul className="sf-srlist">
            <ProductRow
              product={{
                ...p.pubg,
                name: L(
                  "ببجي موبايل PUBG Mobile: شدات UC للنسخة العالمية Global برقم اللاعب",
                  "PUBG Mobile ببجي: UC for the Global version with your Player ID",
                ),
              }}
              query={L("ببجي", "PUBG")}
            />
          </ul>
        </State>
        <State name={L("تحميل (نفس المقاس)", "Loading (same size)")}>
          <SearchResultList products={[]} query="" loading />
        </State>
        <State name={L("لا نتائج", "No results")}>
          <SearchResultList products={[]} query="xyz" />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 6. Tabs, chips, filters and sorting ------------------------------------------------ */

function BrowseSection({ data }: D) {
  const { L, all } = data;
  const cats = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of all)
      if (p.category) seen.set(p.category.slug, p.category.name);
    return [...seen].map(([slug, name]) => ({ slug, name }));
  }, [all]);
  const browser = (
    initial?: Parameters<typeof CatalogueBrowser>[0]["initial"],
  ) => (
    <CatalogueBrowser
      products={all}
      categories={cats}
      renderCard={(p) => <ProductCard data={data} product={p} />}
      initial={initial}
    />
  );
  const sortGroups = [
    {
      options: [
        { value: "featured", label: L("المميزة أولًا", "Featured first") },
        { value: "low", label: L("السعر: من الأقل", "Price: low to high") },
        { value: "high", label: L("السعر: من الأعلى", "Price: high to low") },
        { value: "name", label: L("الاسم", "Name") },
      ],
    },
  ];
  return (
    <Section
      n={6}
      title={L(
        "تبويبات التصنيفات، شرائح التصفية، التصفية والترتيب",
        "Category tabs, filter chips, filtering and sorting",
      )}
      lead={L(
        "تبويبات الكبسولات المعتمدة للتصنيفات (مع العدد)، وشرائح التصفية المعتمدة (aria-pressed، علامة صح عند التحديد، عدد النتائج)، والقائمة المنسدلة المعتمدة للترتيب. على الهاتف تنتقل الشرائح إلى اللوحة السفلية المعتمدة خلف زر «تصفية» يعرض عدد العوامل النشطة. التصفية تعمل فعلًا على المنتجات المعروضة.",
        "The approved pill tabs for categories (with counts), the approved filter chips (aria-pressed, a check when on, result counts) and the approved select for sorting. On phones the chips move into the approved bottom sheet behind one “Filters” button that shows how many are on. Filtering really works on the products shown.",
      )}
      data={L(
        "حقيقي: التصنيفات والمناطق والأسعار. البطاقات هي البطاقات المعتمدة.",
        "Real: categories, regions and prices. The cards are the approved cards.",
      )}
    >
      <Devices L={L} desktop={browser()} phone={browser()} />
      <States L={L}>
        <State name={L("شرائح التصفية", "Filter chips")}>
          <ChipGroup label={L("الحالات", "States")} className="rv-chipstates">
            <Chip>{L("عادي", "Default")}</Chip>
            <Chip force="hover">{L("مرور", "Hover")}</Chip>
            <Chip force="focus">{L("تركيز", "Focus")}</Chip>
            <Chip selected check>
              {L("محدد", "Selected")}
            </Chip>
            <Chip disabled>{L("معطل", "Disabled")}</Chip>
            <Chip count={6}>{L("مع العدد", "With count")}</Chip>
          </ChipGroup>
        </State>
        <State name={L("الترتيب مفتوح", "Sort menu open")}>
          <SelectOpenPreview
            label={L("الترتيب", "Sort")}
            value={L("السعر: من الأقل", "Price: low to high")}
            groups={sortGroups}
            selected="low"
            active="high"
          />
        </State>
        <State name={L("لوحة التصفية على الهاتف", "Filter sheet on phones")}>
          <PanelPreview
            kind="sheet"
            title={L("تصفية", "Filters")}
            closeLabel={L("إغلاق", "Close")}
            footer={
              <span
                className="ds-btn"
                data-variant="primary"
                data-size="md"
                data-block=""
              >
                {L("عرض 3 منتجات", "Show 3 products")}
              </span>
            }
          >
            <ChipGroup label={L("النوع", "Type")}>
              <Chip selected check>
                {L("بطاقة هدايا", "Gift card")}
              </Chip>
              <Chip>{L("شحن مباشر", "Direct top-up")}</Chip>
            </ChipGroup>
          </PanelPreview>
        </State>
        <State name={L("عوامل تصفية نشطة", "Active filters")} wide>
          {browser({ kinds: ["GIFT_CARD"], sort: "low" })}
        </State>
        <State name={L("لا نتائج", "No results")} wide>
          {browser({ category: "battle-royale", kinds: ["GIFT_CARD"] })}
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 7. Product header ------------------------------------------------ */

function HeaderSection({ data }: D) {
  const { L, pdp, p, all } = data;
  const ps = all.find((x) => x.id === "ps-20-us")!;
  const crumbs = (cat: { name: string; href: string }, name: string) => [
    { label: L("الرئيسية", "Home"), href: "/" },
    { label: L("المتجر", "Store"), href: "/store" },
    { label: cat.name, href: cat.href },
    { label: name },
  ];
  const common = {
    crumbsLabel: L("مسار الصفحة", "Breadcrumb"),
    crumbsMore: L("عرض المسار كاملًا", "Show the full path"),
  };
  const pubg = (
    <ProductHeader
      {...common}
      kind="topup"
      name={pdp.product.name}
      art={pdp.product.art}
      banner={pdp.product.banner}
      crumbs={crumbs(pdp.product.category, pdp.product.name)}
      category={pdp.product.category}
      regions={p.pubg.regions}
      lead={pdp.product.description}
      note={pdp.product.regionNote}
    />
  );
  const psCat = {
    name: L("بطاقات الهدايا", "Gift Cards"),
    href: "/categories/gift-cards",
  };
  return (
    <Section
      n={7}
      title={L("رأس معلومات المنتج", "Product information header")}
      lead={L(
        "رأس صفحة المنتج المعتمد (التصميم D) كمكوّن واحد: البانر خلفية، الصورة، المسار، الاسم، شرائح النوع والمنطقة والتصنيف، الوصف وملاحظة المنطقة. بدون بانر يظهر بنفس الأجزاء على خلفية الصفحة الفاتحة. على الهاتف الصورة بجانب الاسم.",
        "The approved product page header (layout D) as one component: the banner as backdrop, the art, breadcrumbs, name, type, region and category chips, description and region note. Without a banner the same parts sit on the light page. On phones the art sits beside the name.",
      )}
      data={L(
        "حقيقي: محتوى ببجي موبايل كاملًا. بطاقة بلايستيشن 20$ تصميمك، ووصفها نص مثال.",
        "Real: all of the PUBG Mobile content. The PlayStation $20 card is your design; its description is sample wording.",
      )}
    >
      <Devices L={L} desktop={pubg} phone={pubg} />
      <States L={L}>
        <State
          name={L("بطاقة هدايا بلا بانر", "Gift card without a banner")}
          wide
        >
          <ProductHeader
            {...common}
            kind="gift"
            name={ps.name}
            art={ps.art}
            crumbs={crumbs(psCat, ps.name)}
            category={psCat}
            regions={ps.regions}
            lead={L(
              "رصيد لمتجر بلايستيشن الأمريكي. يعمل فقط مع حسابات بلايستيشن الأمريكية.",
              "Credit for the US PlayStation Store. Works only with US PlayStation accounts.",
            )}
          />
        </State>
        <State
          name={L(
            "اسم طويل وعدة مناطق، بلا صورة",
            "Long name, several regions, no art",
          )}
          sim={L("محاكاة", "Simulated")}
          wide
        >
          <ProductHeader
            {...common}
            kind="gift"
            name={L(
              "نقاط فالورانت (Valorant Points) لحسابات تركيا وأوروبا والولايات المتحدة والعالمية",
              "Valorant Points for Turkey, Europe, United States and Global accounts",
            )}
            art={null}
            crumbs={crumbs(psCat, L("نقاط فالورانت", "Valorant Points"))}
            category={psCat}
            regions={p.valorant.regions}
            note={data.content.valorantNote}
          />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 8. Quantity ------------------------------------------------ */

function QuantitySection({ data }: D) {
  const { L } = data;
  const demo = <QuantityField unitPrice={555} />;
  return (
    <Section
      n={8}
      title={L("محدد الكمية", "Quantity selector")}
      lead={L(
        "عداد الكمية المعتمد كما هو (زر إنقاص، رقم قابل للكتابة بأرقام لاتينية، زر زيادة) مع سعر الباقة تحته، ومن 2 فأكثر يظهر الحساب الكامل. الحد الأقصى 10 في الطلب كما في الخلفية، ويظهر سببه. معطل حتى تُختار باقة.",
        "The approved stepper unchanged (decrease, a typeable number in Latin digits, increase) with the package price under it and, from 2 up, the full sum. The limit is 10 per order, as in the backend, and says why. Disabled until a package is chosen.",
      )}
      data={L(
        "حقيقي: سعر باقة 660 شدة (555 ج.م) والحد الأقصى 10.",
        "Real: the 660 UC price (EGP 555) and the limit of 10.",
      )}
    >
      <Devices L={L} desktop={demo} phone={demo} />
      <States L={L}>
        <State name={L("لم تُختر باقة (معطل)", "No package chosen (disabled)")}>
          <QuantityField unitPrice={null} />
        </State>
        <State name={L("الحد الأدنى (1)", "Minimum (1)")}>
          <QuantityField unitPrice={555} />
        </State>
        <State name={L("أكثر من واحدة", "More than one")}>
          <QuantityField unitPrice={555} defaultValue={3} />
        </State>
        <State name={L("الحد الأقصى (10)", "Maximum (10)")}>
          <QuantityField unitPrice={57} defaultValue={10} />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 9. Summary and sticky bar ------------------------------------------------ */

function PurchaseDemo({ data, phone }: D & { phone?: boolean }) {
  const { L, ucPackages, currencyArt, pdp } = data;
  const purchase = usePreviewPurchase(ucPackages);
  return (
    <div className="rv-stack">
      <PackageOptions
        label={L("اختر كمية الشدات", "Choose a UC amount")}
        packages={ucPackages.slice(0, 4)}
        currencyArt={currencyArt}
        value={purchase.pkgId}
        onValueChange={purchase.choose}
      />
      <QuantityField
        key={purchase.pkgId ?? "none"}
        unitPrice={purchase.pkg?.price ?? null}
        onValueChange={purchase.setQty}
      />
      {phone ? (
        <div className="rv-inline-bar">
          <BuyBar purchase={purchase} always />
        </div>
      ) : (
        <OrderSummary product={pdp.product} purchase={purchase} />
      )}
    </div>
  );
}

function SummarySection({ data }: D) {
  const { L, ucPackages, primePackages, pdp } = data;
  const uc660 = toPdp(ucPackages[2]);
  const prime6 = toPdp(primePackages[1]);
  return (
    <Section
      n={9}
      title={L(
        "ملخص الشراء وشريط الشراء الثابت على الهاتف",
        "Purchase summary and sticky mobile purchase bar",
      )}
      lead={L(
        "ملخص الطلب وشريط الشراء من صفحة المنتج المعتمدة كما هما، موصولان هنا ببطاقات الباقات ومحدد الكمية. الإجمالي يظهر فقط بعد اختيار باقة، والزر الأساسي بالليموني. على الهاتف يثبت الشريط أسفل الشاشة (هنا معروض في مكانه). لا يُرسل أي طلب.",
        "The order summary and buy bar from the approved product page, unchanged, wired here to the package cards and the quantity selector. The total shows only after a package is chosen, and the main button is lime. On phones the bar is pinned to the bottom of the screen (shown in place here). Nothing is sent.",
      )}
      data={L(
        "حقيقي: الباقات وأسعارها وطرق الدفع.",
        "Real: the packages, their prices and the payment methods.",
      )}
    >
      <Devices
        L={L}
        desktop={<PurchaseDemo data={data} />}
        phone={<PurchaseDemo data={data} phone />}
      />
      <States L={L}>
        <State name={L("الملخص: لم تُختر باقة", "Summary: nothing chosen")}>
          <OrderSummary product={pdp.product} purchase={frozen(undefined, 1)} />
        </State>
        <State name={L("الملخص: باقة × 3", "Summary: package × 3")}>
          <OrderSummary product={pdp.product} purchase={frozen(uc660, 3)} />
        </State>
        <State
          name={L(
            "الملخص: اشتراك (اسم ومدة)",
            "Summary: membership (name and duration)",
          )}
        >
          <OrderSummary
            product={pdp.product}
            purchase={frozen(prime6, 1, "preview")}
          />
        </State>
        <State name={L("الشريط: لم تُختر باقة", "Bar: nothing chosen")}>
          <div className="rv-inline-bar">
            <BuyBar purchase={frozen(undefined, 1, "pick")} always />
          </div>
        </State>
        <State name={L("الشريط: باقة × 2", "Bar: package × 2")}>
          <div className="rv-inline-bar">
            <BuyBar purchase={frozen(uc660, 2)} always />
          </div>
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 10. Product information ------------------------------------------------ */

function InfoSection({ data }: D) {
  const { L, pdp } = data;
  const info = (
    <ProductInfo
      about={pdp.product.about}
      steps={pdp.product.steps}
      faqs={pdp.product.faqs}
    />
  );
  return (
    <Section
      n={10}
      title={L(
        "الوصف وطريقة الشحن والأسئلة الشائعة",
        "Product description, instructions and FAQ accordion",
      )}
      lead={L(
        "أجزاء صفحة المنتج المعتمدة (عن اللعبة، الخطوات المرقمة، الأسئلة بالأكورديون المعتمد) تحت التبويبات المعتمدة. الوصف الطويل يعرض فقرته الأولى ويطوي الباقي خلف «اقرأ المزيد». الجزء الذي لا محتوى له لا يظهر، والتبويب لا يُعرض فارغًا.",
        "The approved product page parts (about, numbered steps, questions in the approved accordion) under the approved tabs. A long description shows its first paragraph and folds the rest behind “Read more”. A part with no content is left out, so no tab is ever empty.",
      )}
      data={L(
        "حقيقي: وصف ببجي موبايل وخطوات الشحن والأسئلة الشائعة من الكتالوج.",
        "Real: PUBG Mobile's description, top-up steps and FAQs from the catalogue.",
      )}
    >
      <Devices L={L} desktop={info} phone={info} />
      <States L={L}>
        <State name={L("مكدّس بلا تبويبات", "Stacked, without tabs")} wide>
          <ProductInfo
            layout="stacked"
            about={pdp.product.description}
            steps={pdp.product.steps}
            faqs={pdp.product.faqs}
          />
        </State>
        <State name={L("بلا أسئلة شائعة", "No FAQ in the catalogue")}>
          <ProductInfo
            about={pdp.product.description}
            steps={pdp.product.steps}
          />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ Page ------------------------------------------------ */

export function StorefrontReview({ locale }: { locale: string }) {
  const en = locale === "en";
  const data = getStorefrontData(locale);
  const { L } = data;
  return (
    <CommerceProvider locale={locale}>
      <DsRoot dir={en ? "ltr" : "rtl"} lang={en ? "en" : "ar"}>
        <div className="rv">
          <header className="rv-top">
            <div className="rv-top__in">
              <div>
                <p className="rv-top__kicker">
                  {L(
                    "نظام تصميم GameArc · معاينة داخلية",
                    "GameArc design system · internal preview",
                  )}
                </p>
                <h1 className="rv-top__title">
                  {L("مكونات المتجر", "Storefront components")}
                </h1>
                <p className="rv-top__lead">
                  {L(
                    "عشرة مكونات للموافقة البصرية، مبنية على مكونات نظام التصميم المعتمدة والبطاقات المعتمدة. لا صفحات كاملة. لا يُرسل أي شيء من هذه الصفحة.",
                    "Ten components for visual approval, built on the approved kit and the approved cards. No full pages. Nothing on this page is sent anywhere.",
                  )}
                </p>
              </div>
              <nav
                className="rv-top__nav"
                aria-label={L("المكونات", "Components")}
              >
                {Array.from({ length: 10 }, (_, i) => (
                  <a key={i} href={`#c${i + 1}`}>
                    {i + 1}
                  </a>
                ))}
                <Link
                  href="/storefront-review"
                  locale={en ? "ar" : "en"}
                  className="rv-top__lang"
                >
                  {en ? "العربية" : "English"}
                </Link>
              </nav>
            </div>
          </header>
          <main className="rv-main">
            <ShortcutsSection data={data} />
            <HeadingsSection data={data} />
            <CarouselsSection data={data} />
            <BannersSection data={data} />
            <SearchSection data={data} />
            <BrowseSection data={data} />
            <HeaderSection data={data} />
            <QuantitySection data={data} />
            <SummarySection data={data} />
            <InfoSection data={data} />
          </main>
        </div>
      </DsRoot>
    </CommerceProvider>
  );
}
