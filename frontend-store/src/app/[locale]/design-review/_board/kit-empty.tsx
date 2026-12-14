"use client";

import { Bell, Inbox, RefreshCw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ds/button";
import { Illustration, type IllustrationName } from "@/components/ds/illustrations";
import { EmptyState } from "@/components/ds/status";
import { Block, grid2, grid4, Section, Tagged } from "./kit-ui";

/** Equal-height frames per row. */
const gridEq = "grid grid-cols-[minmax(0,1fr)] items-stretch gap-x-6 gap-y-7 sm:grid-cols-2 xl:grid-cols-3";

/* Mock content only. These are states inside a page, not pages. */
const T = {
  ar: {
    section: "الحالات الفارغة ومشكلات المحتوى",
    intro: "«فارغ» يعني لا يوجد شيء بعد، وهو ليس خطأ. «مشكلة» تعني أن شيئًا يمنع ظهور المحتوى. الرسم والزر اختياريان، ولا تحتاج كل حالة إلى زر.",
    sizesTitle: "الأحجام",
    emptyTitle: "حالات فارغة",
    problemTitle: "مشكلات المحتوى",
    artTitle: "مجموعة الرسوم",
    anatomyTitle: "الأجزاء الاختيارية",
    size: { compact: "مضغوط داخل قائمة", standard: "قسم", page: "صفحة كاملة" },
    sizesCompact: { t: "لا توجد إشعارات جديدة", b: "سنخبرك هنا عند تحديث حالة طلباتك." },
    sizesPage: { t: "سلتك فارغة", b: "تصفح بطاقات الهدايا وشحن الألعاب، وأضف ما تريد إلى السلة.", a: "تصفّح المتجر", s: "عرض المفضلة" },
    e: {
      cart: { t: "سلتك فارغة", b: "أضف بطاقة أو باقة شحن لتظهر هنا.", a: "تصفّح المتجر" },
      favorites: { t: "لا توجد منتجات في المفضلة", b: "اضغط على القلب في أي منتج لتجده هنا لاحقًا.", a: "اكتشف المنتجات" },
      orders: { t: "لا توجد طلبات بعد", b: "عندما تشتري كودًا أو تشحن لعبة، ستجد الطلب وحالته هنا.", a: "تصفّح المتجر" },
      players: { t: "لا توجد حسابات لاعبين محفوظة", b: "احفظ معرّف اللاعب مرة واحدة، ونملؤه لك عند الشحن.", a: "إضافة حساب لاعب" },
      search: { t: "لا نتائج لـ «فورتنايت ف»", b: "جرّب كلمة أقصر، أو اسم اللعبة بالإنجليزية، أو تأكد من الإملاء.", a: "مسح البحث" },
      filters: { t: "لا توجد منتجات تطابق هذه الفلاتر", b: "جرّب إزالة فلتر أو أكثر لعرض نتائج أوسع.", a: "مسح الفلاتر", s: "تعديل الفلاتر" },
      notifications: { t: "لا توجد إشعارات", b: "سنخبرك هنا بتحديثات طلباتك." },
      products: { t: "لا توجد منتجات في هذه الفئة بعد", b: "نضيف منتجات جديدة باستمرار. تصفّح فئة أخرى في الوقت الحالي.", a: "كل الفئات" },
      giftcards: { t: "لا توجد بطاقات هدايا في حسابك", b: "البطاقات التي تشتريها أو تصلك هدية ستظهر هنا مع أكوادها.", a: "تصفّح بطاقات الهدايا" },
      list: { t: "لا توجد بيانات لعرضها", b: "لم تُسجَّل أي عمليات في هذه الفترة." },
    },
    p: {
      unavailable: { t: "هذا المحتوى غير متاح", b: "ربما أُزيل المنتج أو تغيّر رابطه.", a: "العودة إلى المتجر" },
      connection: { t: "لا يوجد اتصال بالإنترنت", b: "تحقق من الشبكة ثم أعد المحاولة. ما في سلتك محفوظ على هذا الجهاز.", a: "إعادة المحاولة" },
      error: { t: "حدث خطأ أثناء تحميل الصفحة", b: "المشكلة من جهتنا. أعد المحاولة بعد قليل.", a: "إعادة المحاولة", s: "العودة للرئيسية" },
      maintenance: { t: "نُجري صيانة لهذا القسم", b: "بعض الخدمات غير متاحة مؤقتًا. باقي المتجر يعمل كالمعتاد." },
      restricted: { t: "سجّل الدخول لعرض هذه الصفحة", b: "طلباتك وحسابات اللاعبين المحفوظة متاحة بعد تسجيل الدخول.", a: "تسجيل الدخول", s: "إنشاء حساب" },
    },
    names: {
      cart: "سلة فارغة",
      favorites: "لا مفضلة",
      orders: "لا طلبات",
      players: "لا حسابات لاعبين",
      search: "لا نتائج بحث",
      filters: "لا تطابق للفلاتر",
      notifications: "لا إشعارات",
      products: "لا منتجات",
      giftcards: "لا بطاقات هدايا",
      list: "قائمة أو بيانات فارغة (بلا زر)",
      unavailable: "محتوى غير متاح",
      connection: "خطأ في الاتصال",
      error: "حدث خطأ",
      maintenance: "صيانة (بلا زر)",
      restricted: "وصول مقيّد",
    },
    anatomy: [
      ["رسم أو أيقونة", "اختياري. الرسوم للأقسام والصفحات، والأيقونة للحالة المضغوطة."],
      ["عنوان", "يقول ما يحدث بوضوح، بلا لوم."],
      ["وصف", "جملة واحدة مفيدة: لماذا، أو ما الخطوة التالية."],
      ["إجراء أساسي وثانوي", "اختياريان. واحد أساسي على الأكثر."],
    ],
    artNote: "خط كحلي، أجسام بيضاء، لمسة ليموني واحدة. حالات المشكلات تستبدل الليموني بلون تحذير أو خطأ هادئ.",
  },
  en: {
    section: "Empty states and content problems",
    intro: "“Empty” means nothing here yet, and it is not an error. A “problem” means something is stopping the content. The illustration and actions are optional; not every state needs a button.",
    sizesTitle: "Sizes",
    emptyTitle: "Empty states",
    problemTitle: "Content problems",
    artTitle: "Illustration set",
    anatomyTitle: "Optional parts",
    size: { compact: "Compact, inside a list", standard: "Section", page: "Full page" },
    sizesCompact: { t: "No new notifications", b: "We'll let you know here when your orders change." },
    sizesPage: { t: "Your cart is empty", b: "Browse gift cards and game top-ups, and add what you need to your cart.", a: "Browse the store", s: "View wishlist" },
    e: {
      cart: { t: "Your cart is empty", b: "Add a card or a top-up package and it will show here.", a: "Browse the store" },
      favorites: { t: "No favorites yet", b: "Tap the heart on any product to find it here later.", a: "Discover products" },
      orders: { t: "No orders yet", b: "When you buy a code or top up a game, you'll find the order and its status here.", a: "Browse the store" },
      players: { t: "No saved player accounts", b: "Save a Player ID once and we'll fill it in when you top up.", a: "Add player account" },
      search: { t: "No results for “fortnite v”", b: "Try a shorter word, the game's English name, or check the spelling.", a: "Clear search" },
      filters: { t: "No products match these filters", b: "Remove one or more filters to see more results.", a: "Clear filters", s: "Edit filters" },
      notifications: { t: "No notifications", b: "We'll tell you about order updates here." },
      products: { t: "No products in this category yet", b: "We add new products regularly. Browse another category for now.", a: "All categories" },
      giftcards: { t: "No gift cards in your account", b: "Cards you buy or receive as a gift will show here with their codes.", a: "Browse gift cards" },
      list: { t: "Nothing to show", b: "No activity was recorded in this period." },
    },
    p: {
      unavailable: { t: "This content isn't available", b: "The product may have been removed or its link changed.", a: "Back to the store" },
      connection: { t: "You're offline", b: "Check your connection and try again. Your cart is kept on this device.", a: "Try again" },
      error: { t: "Something went wrong loading this page", b: "The problem is on our side. Please try again shortly.", a: "Try again", s: "Go to home" },
      maintenance: { t: "This section is under maintenance", b: "Some services are temporarily unavailable. The rest of the store works as usual." },
      restricted: { t: "Sign in to see this page", b: "Your orders and saved player accounts are available once you sign in.", a: "Sign in", s: "Create account" },
    },
    names: {
      cart: "Empty cart",
      favorites: "No favorites",
      orders: "No orders",
      players: "No player accounts",
      search: "No search results",
      filters: "No filter matches",
      notifications: "No notifications",
      products: "No products",
      giftcards: "No gift cards",
      list: "Empty list or data (no action)",
      unavailable: "Content unavailable",
      connection: "Connection error",
      error: "Something went wrong",
      maintenance: "Maintenance (no action)",
      restricted: "Restricted access",
    },
    anatomy: [
      ["Illustration or icon", "Optional. Illustrations for sections and pages, an icon for compact states."],
      ["Heading", "Says plainly what's happening, without blame."],
      ["Description", "One useful sentence: why, or what to do next."],
      ["Primary and secondary action", "Both optional. At most one primary."],
    ],
    artNote: "Navy line, white bodies, one lime accent. Problem states swap the lime for a calm warning or error tint.",
  },
};

type Copy = typeof T.ar;

const EMPTY = ["cart", "favorites", "orders", "players", "search", "filters", "notifications", "products", "giftcards", "list"] as const;
const ART: IllustrationName[] = ["cart", "favorites", "orders", "players", "search", "filters", "notifications", "products", "giftcards", "list", "player-id", "unavailable", "connection", "error", "maintenance", "restricted"];
const PROBLEM_TONE = { unavailable: "neutral", connection: "warning", error: "error", maintenance: "warning", restricted: "brand" } as const;

export function EmptySection({ locale }: { locale: string }) {
  const c: Copy = locale === "en" ? (T.en as Copy) : T.ar;
  const e = c.e;
  const p = c.p;

  const secondary = (k: (typeof EMPTY)[number]) => (k === "filters" ? <Button variant="ghost" icon={<SlidersHorizontal aria-hidden="true" />}>{e.filters.s}</Button> : undefined);
  const primary = (k: (typeof EMPTY)[number]) => {
    const item = e[k] as { a?: string };
    if (!item.a) return undefined;
    // Search and filters ask the customer to change something: outline. Others lead somewhere: primary.
    return <Button variant={k === "search" || k === "filters" ? "outline" : "primary"}>{item.a}</Button>;
  };

  return (
    <Section id="empty" title={c.section}>
      <p className="t-body-sm m-0 mb-6 max-w-[70ch]">{c.intro}</p>

      <Block title={c.sizesTitle}>
        <div className="flex flex-col gap-7">
          <Tagged name={c.size.compact}>
            <div className="flex max-w-[560px] flex-col gap-3">
              <EmptyState size="compact" icon={<Bell />} title={c.sizesCompact.t}>
                {c.sizesCompact.b}
              </EmptyState>
              <EmptyState size="compact" illustration="players" title={e.players.t} action={<Button size="sm" variant="outline">{e.players.a}</Button>}>
                {e.players.b}
              </EmptyState>
              <EmptyState size="compact" kind="problem" tone="error" icon={<RefreshCw />} title={p.error.t} action={<Button size="sm" variant="outline">{p.error.a}</Button>} />
            </div>
          </Tagged>
          <div className={grid2}>
            <Tagged name={c.size.standard}>
              <div className="kit-empty-frame flex-1">
                <EmptyState illustration="orders" title={e.orders.t} action={primary("orders")}>
                  {e.orders.b}
                </EmptyState>
              </div>
            </Tagged>
            <Tagged name={c.size.page}>
              <div className="kit-empty-frame flex-1">
                <EmptyState size="page" illustration="cart" headingLevel={3} title={c.sizesPage.t} action={<Button size="lg">{c.sizesPage.a}</Button>} secondaryAction={<Button size="lg" variant="ghost">{c.sizesPage.s}</Button>}>
                  {c.sizesPage.b}
                </EmptyState>
              </div>
            </Tagged>
          </div>
        </div>
      </Block>

      <Block title={c.emptyTitle}>
        <div className={gridEq}>
          {EMPTY.map((k) => (
            <Tagged key={k} name={c.names[k]} className="flex flex-col">
              <div className="kit-empty-frame flex-1">
                <EmptyState illustration={k} title={e[k].t} action={primary(k)} secondaryAction={secondary(k)}>
                  {e[k].b}
                </EmptyState>
              </div>
            </Tagged>
          ))}
        </div>
      </Block>

      <Block title={c.problemTitle}>
        <div className={gridEq}>
          {(Object.keys(PROBLEM_TONE) as (keyof typeof PROBLEM_TONE)[]).map((k) => {
            const item = p[k] as { t: string; b: string; a?: string; s?: string };
            return (
              <Tagged key={k} name={c.names[k]} className="flex flex-col">
                <div className="kit-empty-frame flex-1">
                  <EmptyState
                    kind="problem"
                    illustration={k}
                    tone={PROBLEM_TONE[k]}
                    title={item.t}
                    action={item.a ? <Button variant={k === "restricted" ? "primary" : "outline"} icon={k === "connection" || k === "error" ? <RefreshCw aria-hidden="true" /> : undefined}>{item.a}</Button> : undefined}
                    secondaryAction={item.s ? <Button variant="ghost">{item.s}</Button> : undefined}
                  >
                    {item.b}
                  </EmptyState>
                </div>
              </Tagged>
            );
          })}
        </div>
      </Block>

      <Block title={c.artTitle}>
        <p className="t-body-sm m-0 mb-5">{c.artNote}</p>
        <div className="kit-art-grid">
          {ART.map((name) => (
            <figure key={name} className="kit-art">
              <Illustration name={name} tone={name in PROBLEM_TONE ? PROBLEM_TONE[name as keyof typeof PROBLEM_TONE] : "brand"} />
              <figcaption>
                <code className="kit-code">{name}</code>
              </figcaption>
            </figure>
          ))}
        </div>
      </Block>

      <Block title={c.anatomyTitle}>
        <div className={grid4}>
          {c.anatomy.map(([k, v]) => (
            <div key={k} className="kit-note">
              <p className="kit-note__title">{k}</p>
              <p className="kit-note__body">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 max-w-[560px]">
          <EmptyState size="compact" icon={<Inbox />} title={e.list.t}>
            {e.list.b}
          </EmptyState>
        </div>
      </Block>
    </Section>
  );
}
