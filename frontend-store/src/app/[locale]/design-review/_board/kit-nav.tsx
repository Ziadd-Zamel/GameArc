"use client";

import { Code2, Copy, Eye, FileDown, Gamepad2, Heart, Home, LogOut, Package, Share2, ShieldCheck, Tag, Trash2, Undo2, UserRound } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ds/button";
import { RadioGroup } from "@/components/ds/choice";
import { BottomSheet, Collapsible, Drawer, PanelPreview } from "@/components/ds/dialog";
import { KeyValue, Price } from "@/components/ds/display";
import { Breadcrumbs, ContextMenu, HorizontalNav, MenuButton, MenuPreview, OverflowMenu, Pagination, PrevNext, StepIndicator, Stepper, VerticalNav, type MenuEntry } from "@/components/ds/nav";
import { Block, grid2, grid3, Section, Tagged } from "./kit-ui";

const T = {
  ar: {
    nav: "التنقّل والقوائم",
    crumbs: { title: "مسار التنقّل", label: "مسار التنقّل", more: "إظهار المستويات المخفية", items: ["الرئيسية", "بطاقات الهدايا", "PlayStation", "بطاقة PlayStation Store بقيمة 50 دولار"], note: "على الموبايل تُختصر المستويات الوسطى إلى «…»" },
    pager: { title: "ترقيم الصفحات", nav: "صفحات النتائج", prev: "السابق", next: "التالي", page: (n: number) => `صفحة ${n}`, of: (n: number, t: number) => `صفحة ${n} من ${t}` },
    prevNext: { title: "السابق والتالي", label: "مقالات المساعدة", prev: { kicker: "السابق", title: "طرق الدفع المتاحة" }, next: { kicker: "التالي", title: "كيف تتبّع طلبك" } },
    steps: { title: "مؤشر الخطوات", name: "الدفع", label: (c: number, t: number) => `الخطوة ${c} من ${t}` },
    stepper: { title: "شريط التقدّم بالخطوات", label: "خطوات الشراء", done: "مكتملة", steps: [{ title: "السلة" }, { title: "بيانات الشحن", hint: "معرّف اللاعب" }, { title: "الدفع" }, { title: "التأكيد" }] },
    hnav: { title: "تنقّل أفقي", label: "أقسام المتجر", links: ["الرئيسية", "الألعاب", "بطاقات الهدايا", "الاشتراكات", "العروض"] },
    vnav: { title: "تنقّل عمودي", label: "حسابي", g1: "المشتريات", g2: "الحساب", links: ["طلباتي", "الأكواد", "معرّفات اللاعبين", "المفضلة", "البيانات الشخصية", "الأمان", "تسجيل الخروج"] },
    menus: "القوائم",
    menuCases: { dropdown: "قائمة إجراءات", sort: "قائمة باختيارات", overflow: "قائمة المزيد", context: "قائمة السياق", preview: "شكل القائمة" },
    actions: { view: "عرض التفاصيل", copy: "نسخ رقم الطلب", invoice: "تحميل الفاتورة", refund: "طلب استرداد", refundHint: "بعد التسليم", cancel: "إلغاء الطلب", group: "الطلب" },
    sort: { label: "ترتيب حسب", newest: "الأحدث", price: "السعر", popular: "الأكثر طلبًا", inStock: "المتوفر فقط" },
    more: "خيارات أخرى",
    ctx: { area: "اضغط بزر الفأرة الأيمن أو اضغط مطولًا هنا", share: "مشاركة", fav: "أضف إلى المفضلة", copy: "نسخ الرابط", remove: "إزالة" },
    overlays: "الألواح الجانبية والأقسام القابلة للطي",
    ovCases: { dialog: "نافذة", confirm: "تأكيد", destructive: "تأكيد إجراء نهائي", drawer: "لوح جانبي", sheet: "لوح سفلي للموبايل", popover: "نافذة منبثقة", tooltip: "تلميح", accordion: "أكورديون", collapsible: "قسم قابل للطي" },
    open: "افتح",
    close: "إغلاق",
    cart: { title: "السلة", item1: "بطاقة PlayStation 50$", item2: "660 UC لببجي موبايل", total: "الإجمالي", checkout: "إتمام الشراء", keep: "مواصلة التسوق" },
    sortSheet: { title: "ترتيب النتائج", apply: "تطبيق" },
    terms: { show: "عرض شروط العرض", hide: "إخفاء الشروط", lead: "الخصم 20% على بطاقات Xbox حتى منتصف ليل الأحد.", body: "العرض لكل حساب مرة واحدة، ولا يُجمع مع أكواد خصم أخرى. الكمية محدودة حسب توفر المورّد." },
  },
  en: {
    nav: "Navigation and menus",
    crumbs: { title: "Breadcrumbs", label: "Breadcrumb", more: "Show hidden levels", items: ["Home", "Gift cards", "PlayStation", "PlayStation Store card, $50"], note: "On phones the middle levels collapse into “…”" },
    pager: { title: "Pagination", nav: "Result pages", prev: "Previous", next: "Next", page: (n: number) => `Page ${n}`, of: (n: number, t: number) => `Page ${n} of ${t}` },
    prevNext: { title: "Previous and next", label: "Help articles", prev: { kicker: "Previous", title: "Available payment methods" }, next: { kicker: "Next", title: "How to track your order" } },
    steps: { title: "Step indicator", name: "Payment", label: (c: number, t: number) => `Step ${c} of ${t}` },
    stepper: { title: "Progress stepper", label: "Checkout steps", done: "completed", steps: [{ title: "Cart" }, { title: "Top-up details", hint: "Player ID" }, { title: "Payment" }, { title: "Confirmation" }] },
    hnav: { title: "Horizontal navigation", label: "Store sections", links: ["Home", "Games", "Gift cards", "Subscriptions", "Deals"] },
    vnav: { title: "Vertical navigation", label: "My account", g1: "Purchases", g2: "Account", links: ["My orders", "Codes", "Player IDs", "Wishlist", "Personal details", "Security", "Sign out"] },
    menus: "Menus",
    menuCases: { dropdown: "Action menu", sort: "Menu with choices", overflow: "Overflow menu", context: "Context menu", preview: "Menu panel" },
    actions: { view: "View details", copy: "Copy order number", invoice: "Download invoice", refund: "Request a refund", refundHint: "After delivery", cancel: "Cancel order", group: "Order" },
    sort: { label: "Sort by", newest: "Newest", price: "Price", popular: "Most popular", inStock: "In stock only" },
    more: "More options",
    ctx: { area: "Right-click or long-press here", share: "Share", fav: "Add to wishlist", copy: "Copy link", remove: "Remove" },
    overlays: "Drawers, sheets and collapsibles",
    ovCases: { dialog: "Dialog", confirm: "Confirmation", destructive: "Destructive confirmation", drawer: "Drawer", sheet: "Mobile bottom sheet", popover: "Popover", tooltip: "Tooltip", accordion: "Accordion", collapsible: "Collapsible section" },
    open: "Open",
    close: "Close",
    cart: { title: "Cart", item1: "PlayStation card $50", item2: "660 UC for PUBG Mobile", total: "Total", checkout: "Checkout", keep: "Keep shopping" },
    sortSheet: { title: "Sort results", apply: "Apply" },
    terms: { show: "Show offer terms", hide: "Hide terms", lead: "20% off Xbox cards until Sunday midnight.", body: "One use per account; can't be combined with other discount codes. Limited by supplier stock." },
  },
};

type Copy = typeof T.ar;
const copy = (locale: string): Copy => (locale === "en" ? (T.en as Copy) : T.ar);

export function NavigationSection({ locale }: { locale: string }) {
  const c = copy(locale);
  const [inStock, setInStock] = useState(true);
  const [sort, setSort] = useState("newest");
  const hIcons = [<Home key="h" aria-hidden="true" />, <Gamepad2 key="g" aria-hidden="true" />, null, null, <Tag key="t" aria-hidden="true" />];
  const vIcons = [Package, Code2, Gamepad2, Heart, UserRound, ShieldCheck, LogOut];
  const actions: MenuEntry[] = [
    { type: "label", label: c.actions.group },
    { type: "item", label: c.actions.view, icon: <Eye aria-hidden="true" /> },
    { type: "item", label: c.actions.copy, icon: <Copy aria-hidden="true" /> },
    { type: "item", label: c.actions.invoice, icon: <FileDown aria-hidden="true" /> },
    { type: "item", label: c.actions.refund, icon: <Undo2 aria-hidden="true" />, disabled: true, hint: c.actions.refundHint },
    { type: "sep" },
    { type: "item", label: c.actions.cancel, icon: <Trash2 aria-hidden="true" />, danger: true },
  ];
  const sortEntries: MenuEntry[] = [
    ...(["newest", "price", "popular"] as const).map((k) => ({ type: "check" as const, label: c.sort[k], checked: sort === k, onCheckedChange: () => setSort(k) })),
    { type: "sep" },
    { type: "check", label: c.sort.inStock, checked: inStock, onCheckedChange: setInStock },
  ];
  return (
    <Section id="navigation" title={c.nav}>
      <Block title={c.crumbs.title}>
        <Breadcrumbs label={c.crumbs.label} moreLabel={c.crumbs.more} items={c.crumbs.items.map((l) => ({ label: l, href: "#" }))} />
        <p className="t-caption m-0 mt-2">{c.crumbs.note}</p>
      </Block>

      <Block title={`${c.pager.title} · ${c.prevNext.title}`}>
        <div className="flex flex-col gap-6">
          <Pagination total={12} defaultPage={3} labels={c.pager} />
          <PrevNext label={c.prevNext.label} prev={c.prevNext.prev} next={c.prevNext.next} />
        </div>
      </Block>

      <Block title={`${c.steps.title} · ${c.stepper.title}`}>
        <div className="flex flex-col gap-8">
          <div className="max-w-[420px]">
            <StepIndicator current={2} total={4} title={c.steps.name} label={c.steps.label} />
          </div>
          <Stepper label={c.stepper.label} steps={c.stepper.steps} current={3} doneLabel={c.stepper.done} />
        </div>
      </Block>

      <Block title={`${c.hnav.title} · ${c.vnav.title}`}>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <HorizontalNav label={c.hnav.label} links={c.hnav.links.map((l, i) => ({ href: `#h${i}`, label: l, icon: hIcons[i] ?? undefined, current: i === 2 }))} />
          <div className="ds-surface p-3">
            <VerticalNav
              label={c.vnav.label}
              groups={[
                { title: c.vnav.g1, links: c.vnav.links.slice(0, 4).map((l, i) => ({ href: `#v${i}`, label: l, icon: (() => { const I = vIcons[i]; return <I aria-hidden="true" />; })(), current: i === 0, count: i === 0 ? 3 : undefined })) },
                { title: c.vnav.g2, links: c.vnav.links.slice(4).map((l, i) => ({ href: `#w${i}`, label: l, icon: (() => { const I = vIcons[i + 4]; return <I aria-hidden="true" />; })() })) },
              ]}
            />
          </div>
        </div>
      </Block>

      <Block title={c.menus}>
        <div className={grid3}>
          <Tagged name={c.menuCases.dropdown}>
            <div className="flex flex-wrap items-center gap-3">
              <MenuButton label={c.actions.group} entries={actions} />
              <Tagged name={c.menuCases.overflow} className="contents">
                <OverflowMenu label={c.more} entries={actions.slice(1)} />
              </Tagged>
            </div>
          </Tagged>
          <Tagged name={c.menuCases.sort}>
            <MenuButton label={`${c.sort.label}: ${c.sort[sort as "newest"]}`} entries={sortEntries} variant="secondary" />
          </Tagged>
          <Tagged name={c.menuCases.context}>
            <ContextMenu
              area={
                <div className="ds-ctx-area" tabIndex={0}>
                  {c.ctx.area}
                </div>
              }
              entries={[
                { label: c.ctx.share, icon: <Share2 aria-hidden="true" /> },
                { label: c.ctx.fav, icon: <Heart aria-hidden="true" /> },
                { label: c.ctx.copy, icon: <Copy aria-hidden="true" /> },
                { label: c.ctx.remove, icon: <Trash2 aria-hidden="true" />, danger: true },
              ]}
            />
          </Tagged>
          <Tagged name={c.menuCases.preview}>
            <MenuPreview label={c.menuCases.preview} entries={actions} />
          </Tagged>
        </div>
      </Block>
    </Section>
  );
}

export function OverlaysSection({ locale }: { locale: string }) {
  const c = copy(locale);
  const o = c.ovCases;
  const sortOptions = [
    { value: "newest", label: c.sort.newest },
    { value: "price", label: c.sort.price },
    { value: "popular", label: c.sort.popular },
  ];
  const cartBody = (
    <KeyValue
      rows={[
        { key: c.cart.item1, value: <Price locale={locale} amount={2450} size="sm" wasLabel="" nowLabel="" /> },
        { key: c.cart.item2, value: <Price locale={locale} amount={449} size="sm" wasLabel="" nowLabel="" /> },
        { key: c.cart.total, value: <Price locale={locale} amount={2899} size="sm" wasLabel="" nowLabel="" />, total: true },
      ]}
    />
  );
  return (
    <Section id="overlays" title={c.overlays}>
      <Block title={`${o.drawer} · ${o.sheet}`}>
        <div className={grid2}>
          <Tagged name={o.drawer}>
            <PanelPreview
              kind="drawer"
              title={c.cart.title}
              closeLabel={c.close}
              footer={
                <>
                  <Button variant="outline" tabIndex={-1}>
                    {c.cart.keep}
                  </Button>
                  <Button tabIndex={-1}>{c.cart.checkout}</Button>
                </>
              }
            >
              {cartBody}
            </PanelPreview>
            <div className="mt-3">
              <Drawer
                trigger={<Button variant="secondary">{`${c.open}: ${o.drawer}`}</Button>}
                title={c.cart.title}
                closeLabel={c.close}
                footer={(close) => (
                  <>
                    <Button variant="outline" onClick={close}>
                      {c.cart.keep}
                    </Button>
                    <Button onClick={close}>{c.cart.checkout}</Button>
                  </>
                )}
              >
                {cartBody}
              </Drawer>
            </div>
          </Tagged>
          <Tagged name={o.sheet}>
            <PanelPreview kind="sheet" title={c.sortSheet.title} closeLabel={c.close} footer={<Button tabIndex={-1}>{c.sortSheet.apply}</Button>}>
              <RadioGroup label={c.sort.label} options={sortOptions} defaultValue="newest" />
            </PanelPreview>
            <div className="mt-3">
              <BottomSheet trigger={<Button variant="secondary">{`${c.open}: ${o.sheet}`}</Button>} title={c.sortSheet.title} closeLabel={c.close} footer={(close) => <Button onClick={close}>{c.sortSheet.apply}</Button>}>
                <RadioGroup label={c.sort.label} options={sortOptions} defaultValue="newest" />
              </BottomSheet>
            </div>
          </Tagged>
        </div>
      </Block>

      <Block title={o.collapsible}>
        <div className={grid2}>
          <Collapsible showLabel={c.terms.show} hideLabel={c.terms.hide} preview={<p className="t-body-sm m-0">{c.terms.lead}</p>}>
            <p className="t-body-sm m-0 pb-1">{c.terms.body}</p>
          </Collapsible>
        </div>
      </Block>
    </Section>
  );
}

