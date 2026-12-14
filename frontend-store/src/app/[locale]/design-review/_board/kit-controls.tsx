"use client";

import { CalendarDays, CreditCard, Gamepad2, Gift, LayoutGrid, List, Monitor, Smartphone, Store, Tag, Zap } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { AvailabilityBadge, Badge, Chip, ChipGroup, PromoBadge, RemovableChip, StatusBadge, TypeBadge, type OrderStatus } from "@/components/ds/badge";
import { Button } from "@/components/ds/button";
import { Checkbox, CheckboxGroup, RadioCardGroup, RadioGroup, Switch } from "@/components/ds/choice";
import { Count } from "@/components/ds/display";
import { Segmented, Tabs, type TabItem } from "@/components/ds/tabs";
import { Block, grid2, grid3, grid4, Section, Tagged } from "./kit-ui";

const T = {
  ar: {
    s: { unchecked: "غير محدد", checked: "محدد", indeterminate: "جزئي", hover: "تمرير", focus: "تركيز", disabledOff: "معطّل", disabledOn: "معطّل ومحدد", invalid: "خطأ", on: "تشغيل", off: "إيقاف", loading: "جارٍ الحفظ", disabled: "معطّل" },
    selection: "عناصر الاختيار",
    checkbox: "مربع الاختيار",
    saveId: "احفظ معرّف اللاعب للمرة القادمة",
    saveIdDesc: "نملؤه لك تلقائيًا عند الشحن التالي، ويمكنك حذفه من حسابك.",
    terms: "أوافق على الشروط وسياسة الاسترداد",
    termsError: "يجب الموافقة على الشروط للمتابعة.",
    news: "أرسل لي عروض الألعاب التي أتابعها",
    newsDesc: "رسالة واحدة في الأسبوع على الأكثر. غير محدد افتراضيًا.",
    group: "مجموعة",
    selectAll: "تحديد الكل",
    notifyLegend: "أبلغني عند",
    notifyAll: "كل التحديثات",
    notify: [
      { value: "paid", label: "تأكيد الدفع" },
      { value: "delivered", label: "تسليم الكود", description: "على البريد وداخل حسابك." },
      { value: "status", label: "تغيّر حالة الطلب" },
      { value: "wish", label: "انخفاض سعر منتج في المفضلة", disabled: true, description: "متاح بعد تفعيل الحساب." },
    ],
    groupError: "اختر طريقة واحدة على الأقل.",
    radio: "زر الاختيار",
    deliveryLabel: "أين نرسل الكود؟",
    delivery: [
      { value: "email", label: "البريد الإلكتروني" },
      { value: "sms", label: "رسالة نصية", description: "على رقم الموبايل المسجّل." },
      { value: "account", label: "داخل حسابي فقط", disabled: true, description: "متاح بعد تسجيل الدخول." },
    ],
    currencyLabel: "عرض الأسعار",
    currency: [
      { value: "egp", label: "بالجنيه" },
      { value: "usd", label: "بالدولار" },
    ],
    rcards: "بطاقات الاختيار",
    titleOnly: "عنوان فقط",
    ucLabel: "عدد الشدات",
    uc: [
      { value: "60", label: "60 UC" },
      { value: "325", label: "325 UC" },
      { value: "660", label: "660 UC" },
      { value: "1800", label: "1800 UC" },
    ],
    titleDesc: "عنوان ووصف",
    speedLabel: "سرعة التسليم",
    speed: [
      { value: "now", label: "فوري", description: "يُسلَّم الكود بعد تأكيد الدفع." },
      { value: "scheduled", label: "في موعد تختاره", description: "مناسب للهدايا: نرسله في اليوم والساعة التي تحددها." },
    ],
    iconTitle: "أيقونة وعنوان",
    payLabel: "طريقة الدفع",
    pay: [
      { value: "card", label: "بطاقة بنكية" },
      { value: "wallet", label: "محفظة إلكترونية" },
      { value: "fawry", label: "فوري" },
    ],
    full: "أيقونة، عنوان، وصف، معلومة إضافية، وخيار معطّل بسبب",
    planLabel: "مدة الاشتراك",
    plans: [
      { value: "1m", label: "شهر", description: "يتجدد يدويًا كل شهر.", trailing: "349 ج.م" },
      { value: "3m", label: "3 أشهر", description: "دفعة واحدة كل 3 أشهر.", trailing: "939 ج.م" },
      { value: "12m", label: "سنة", description: "أفضل قيمة للاعبين المنتظمين.", trailing: "3,349 ج.م", disabled: true, reason: "غير متاح لحسابات المنطقة الحالية." },
    ],
    switchTitle: "مفتاح التشغيل",
    sw: { orders: "إشعارات حالة الطلب", ordersDesc: "عند تأكيد الدفع وتسليم الكود.", offers: "العروض والخصومات", dark: "الوضع الليلي", sounds: "أصوات الإشعارات", saving: "حفظ بطاقات الدفع", savingDesc: "يُحفظ التغيير مباشرة." },
    tabsTitle: "التبويبات والتحكم المقسّم",
    tabs: { label: "أقسام المتجر", more: { start: "تبويبات سابقة", end: "تبويبات أخرى" } },
    tabV: { track: "داخل مسار مشترك", pills: "حبوب مستقلة", underline: "خط سفلي للمحتوى" },
    tabCases: { counts: "مع عدّاد", icons: "مع أيقونات", noCount: "بدون عدّاد", states: "حالات: تمرير، تركيز، معطّل", overflow: "قائمة طويلة تتجاوز العرض" },
    items: [
      { value: "all", label: "الكل", count: 48 },
      { value: "topup", label: "شحن مباشر", count: 12 },
      { value: "gift", label: "بطاقات هدايا", count: 18 },
      { value: "subs", label: "اشتراكات", count: 6 },
      { value: "deals", label: "عروض اليوم", count: 3 },
    ],
    longItems: [
      { value: "all", label: "الكل" },
      { value: "pubg", label: "ببجي موبايل" },
      { value: "ff", label: "فري فاير" },
      { value: "psn", label: "بطاقات PlayStation Store" },
      { value: "xbox", label: "Xbox Game Pass Ultimate" },
      { value: "steam", label: "محفظة Steam" },
      { value: "nintendo", label: "Nintendo eShop" },
      { value: "valorant", label: "نقاط فالورانت" },
      { value: "roblox", label: "Robux" },
    ],
    orderTabs: [
      { value: "details", label: "التفاصيل" },
      { value: "codes", label: "الأكواد", count: 2 },
      { value: "invoice", label: "الفاتورة" },
      { value: "help", label: "المساعدة" },
    ],
    panel: "محتوى التبويب المختار يظهر هنا، والتبويب مرتبط به.",
    seg: "التحكم المقسّم",
    segCases: { two: "خياران", three: "ثلاثة خيارات", iconOnly: "أيقونات فقط", iconText: "أيقونة ونص", full: "بعرض كامل", disabled: "خيار معطّل" },
    billing: { label: "دورة الدفع", m: "شهري", y: "سنوي" },
    period: { label: "الفترة", d: "اليوم", w: "الأسبوع", m: "الشهر" },
    view: { label: "طريقة العرض", grid: "شبكة", list: "قائمة" },
    platform: { label: "المنصة", mobile: "موبايل", pc: "كمبيوتر", console: "كونسول" },
    badges: "الشارات والفلاتر",
    statusTitle: "حالة الطلب",
    statuses: [
      ["completed", "مكتمل"],
      ["processing", "قيد التنفيذ"],
      ["pending", "قيد الانتظار"],
      ["awaiting", "بانتظار الدفع"],
      ["failed", "فشل الدفع"],
      ["cancelled", "ملغي"],
      ["refunded", "مُسترد"],
      ["expired", "منتهي"],
    ] as [OrderStatus, string][],
    variants: { subtle: "هادئ", solid: "مصمت", outline: "إطار", dot: "نقطة" },
    availTitle: "التوفر",
    avail: { in: "متوفر", low: "كمية محدودة", out: "نفد المخزون", unavailable: "غير متاح", available: "متاح الآن" },
    promoTitle: "الترويج",
    promo: { new: "جديد", best: "الأكثر مبيعًا", popular: "رائج", offer: "عرض", discount: "−20%" },
    typeTitle: "نوع المنتج",
    types: { topup: "شحن مباشر", gift: "بطاقة هدية", sub: "اشتراك", region: "مصر", platform: "PlayStation" },
    countersTitle: "العدّادات",
    counters: { tab: "تبويب", notif: "إشعارات", unread: "غير مقروء", big: "كبير" },
    sizes: "الأحجام: 28 · 24",
    chipsTitle: "الفلاتر (شرائح)",
    chipCases: { single: "اختيار واحد مع عدّاد", multi: "اختيار متعدد", removable: "فلاتر مطبّقة قابلة للإزالة", states: "حالات", scroll: "عناوين طويلة: تمرير أفقي" },
    platforms: [
      { v: "all", l: "الكل", n: 48 },
      { v: "ps", l: "PlayStation", n: 14 },
      { v: "xbox", l: "Xbox", n: 9 },
      { v: "steam", l: "Steam", n: 11 },
      { v: "mobile", l: "ألعاب الموبايل", n: 14 },
    ],
    genres: ["أكشن", "رياضة", "سباقات", "باتل رويال", "استراتيجية"],
    applied: ["PlayStation", "أقل من 500 ج.م", "شحن مباشر"],
    remove: (x: string) => `إزالة ${x}`,
    clearAll: "مسح الكل",
    restore: "إعادة الفلاتر",
    chipStates: { hover: "تمرير", focus: "تركيز", disabled: "نفدت الكمية", icon: "عروض" },
    longChips: ["بطاقات PlayStation Store الأمريكية", "اشتراكات Xbox Game Pass Ultimate", "محفظة Steam بالجنيه المصري", "بطاقات Google Play", "شحن فري فاير بالمعرّف"],
    groupLabel: "تصفية حسب المنصة",
  },
  en: {
    s: { unchecked: "Unchecked", checked: "Checked", indeterminate: "Indeterminate", hover: "Hover", focus: "Focus", disabledOff: "Disabled", disabledOn: "Disabled, checked", invalid: "Invalid", on: "On", off: "Off", loading: "Saving", disabled: "Disabled" },
    selection: "Selection controls",
    checkbox: "Checkbox",
    saveId: "Save this player ID for next time",
    saveIdDesc: "We'll fill it in for your next top-up. You can remove it from your account.",
    terms: "I agree to the terms and refund policy",
    termsError: "Please accept the terms to continue.",
    news: "Send me offers for games I follow",
    newsDesc: "At most one email a week. Off by default.",
    group: "Group",
    selectAll: "Select all",
    notifyLegend: "Notify me when",
    notifyAll: "All updates",
    notify: [
      { value: "paid", label: "Payment is confirmed" },
      { value: "delivered", label: "The code is delivered", description: "By email and in your account." },
      { value: "status", label: "The order status changes" },
      { value: "wish", label: "A wishlist item drops in price", disabled: true, description: "Available once your account is verified." },
    ],
    groupError: "Choose at least one option.",
    radio: "Radio button",
    deliveryLabel: "Where should we send the code?",
    delivery: [
      { value: "email", label: "Email" },
      { value: "sms", label: "Text message", description: "To your registered mobile number." },
      { value: "account", label: "In my account only", disabled: true, description: "Available after you sign in." },
    ],
    currencyLabel: "Show prices",
    currency: [
      { value: "egp", label: "In EGP" },
      { value: "usd", label: "In USD" },
    ],
    rcards: "Radio cards",
    titleOnly: "Title only",
    ucLabel: "UC amount",
    uc: [
      { value: "60", label: "60 UC" },
      { value: "325", label: "325 UC" },
      { value: "660", label: "660 UC" },
      { value: "1800", label: "1800 UC" },
    ],
    titleDesc: "Title and description",
    speedLabel: "Delivery",
    speed: [
      { value: "now", label: "Instant", description: "The code is delivered after payment is confirmed." },
      { value: "scheduled", label: "At a time you choose", description: "For gifts: we send it on the day and hour you pick." },
    ],
    iconTitle: "Icon and title",
    payLabel: "Payment method",
    pay: [
      { value: "card", label: "Bank card" },
      { value: "wallet", label: "Mobile wallet" },
      { value: "fawry", label: "Fawry" },
    ],
    full: "Icon, title, description, trailing information, and a disabled option with a reason",
    planLabel: "Subscription length",
    plans: [
      { value: "1m", label: "1 month", description: "Renew manually each month.", trailing: "EGP 349" },
      { value: "3m", label: "3 months", description: "One payment every 3 months.", trailing: "EGP 939" },
      { value: "12m", label: "12 months", description: "Best value for regular players.", trailing: "EGP 3,349", disabled: true, reason: "Not available for accounts in this region." },
    ],
    switchTitle: "Switch",
    sw: { orders: "Order status notifications", ordersDesc: "When payment is confirmed and the code is delivered.", offers: "Offers and discounts", dark: "Dark mode", sounds: "Notification sounds", saving: "Save payment cards", savingDesc: "Changes are saved immediately." },
    tabsTitle: "Tabs and segmented controls",
    tabs: { label: "Store sections", more: { start: "Previous tabs", end: "More tabs" } },
    tabV: { track: "In a shared track", pills: "Independent pills", underline: "Underline for content" },
    tabCases: { counts: "With counts", icons: "With icons", noCount: "Without counts", states: "States: hover, focus, disabled", overflow: "Long list that overflows" },
    items: [
      { value: "all", label: "All", count: 48 },
      { value: "topup", label: "Direct top-up", count: 12 },
      { value: "gift", label: "Gift cards", count: 18 },
      { value: "subs", label: "Subscriptions", count: 6 },
      { value: "deals", label: "Today's deals", count: 3 },
    ],
    longItems: [
      { value: "all", label: "All" },
      { value: "pubg", label: "PUBG Mobile" },
      { value: "ff", label: "Free Fire" },
      { value: "psn", label: "PlayStation Store cards" },
      { value: "xbox", label: "Xbox Game Pass Ultimate" },
      { value: "steam", label: "Steam Wallet" },
      { value: "nintendo", label: "Nintendo eShop" },
      { value: "valorant", label: "Valorant Points" },
      { value: "roblox", label: "Robux" },
    ],
    orderTabs: [
      { value: "details", label: "Details" },
      { value: "codes", label: "Codes", count: 2 },
      { value: "invoice", label: "Invoice" },
      { value: "help", label: "Help" },
    ],
    panel: "The selected tab's content appears here, linked to its tab.",
    seg: "Segmented control",
    segCases: { two: "Two options", three: "Three options", iconOnly: "Icons only", iconText: "Icon and text", full: "Full width", disabled: "Disabled option" },
    billing: { label: "Billing", m: "Monthly", y: "Yearly" },
    period: { label: "Period", d: "Today", w: "Week", m: "Month" },
    view: { label: "View", grid: "Grid", list: "List" },
    platform: { label: "Platform", mobile: "Mobile", pc: "PC", console: "Console" },
    badges: "Badges and filters",
    statusTitle: "Order status",
    statuses: [
      ["completed", "Completed"],
      ["processing", "Processing"],
      ["pending", "Pending"],
      ["awaiting", "Awaiting payment"],
      ["failed", "Payment failed"],
      ["cancelled", "Cancelled"],
      ["refunded", "Refunded"],
      ["expired", "Expired"],
    ] as [OrderStatus, string][],
    variants: { subtle: "Subtle", solid: "Solid", outline: "Outline", dot: "Dot" },
    availTitle: "Availability",
    avail: { in: "In stock", low: "Low stock", out: "Out of stock", unavailable: "Unavailable", available: "Available now" },
    promoTitle: "Promotion",
    promo: { new: "New", best: "Bestseller", popular: "Popular", offer: "Offer", discount: "−20%" },
    typeTitle: "Product type",
    types: { topup: "Direct top-up", gift: "Gift card", sub: "Subscription", region: "Egypt", platform: "PlayStation" },
    countersTitle: "Counters",
    counters: { tab: "Tab", notif: "Notifications", unread: "Unread", big: "Large" },
    sizes: "Sizes: 28 · 24",
    chipsTitle: "Filter chips",
    chipCases: { single: "Single choice with counts", multi: "Multiple choice", removable: "Applied filters, removable", states: "States", scroll: "Long labels: horizontal scroll" },
    platforms: [
      { v: "all", l: "All", n: 48 },
      { v: "ps", l: "PlayStation", n: 14 },
      { v: "xbox", l: "Xbox", n: 9 },
      { v: "steam", l: "Steam", n: 11 },
      { v: "mobile", l: "Mobile games", n: 14 },
    ],
    genres: ["Action", "Sports", "Racing", "Battle royale", "Strategy"],
    applied: ["PlayStation", "Under EGP 500", "Direct top-up"],
    remove: (x: string) => `Remove ${x}`,
    clearAll: "Clear all",
    restore: "Restore filters",
    chipStates: { hover: "Hover", focus: "Focus", disabled: "Sold out", icon: "Deals" },
    longChips: ["US PlayStation Store cards", "Xbox Game Pass Ultimate subscriptions", "Steam Wallet in Egyptian pounds", "Google Play cards", "Free Fire top-up by player ID"],
    groupLabel: "Filter by platform",
  },
};

type Copy = typeof T.ar;
const copy = (locale: string): Copy => (locale === "en" ? (T.en as Copy) : T.ar);

/* ------------------------------------------------------------------------------------------------ */

export function SelectionSection({ locale }: { locale: string }) {
  const c = copy(locale);
  const s = c.s;
  const payIcons = { card: <CreditCard />, wallet: <Smartphone />, fawry: <Store /> } as Record<string, ReactNode>;
  return (
    <Section id="selection" title={c.selection}>
      <Block title={c.checkbox}>
        <div className={grid4}>
          <Tagged name={s.unchecked}>
            <Checkbox label={c.terms} />
          </Tagged>
          <Tagged name={s.checked}>
            <Checkbox label={c.saveId} defaultChecked />
          </Tagged>
          <Tagged name={s.indeterminate}>
            <Checkbox label={c.selectAll} checked="indeterminate" />
          </Tagged>
          <Tagged name={s.hover}>
            <Checkbox label={c.saveId} force="hover" />
          </Tagged>
          <Tagged name={s.focus}>
            <Checkbox label={c.saveId} defaultChecked force="focus" />
          </Tagged>
          <Tagged name={s.disabledOff}>
            <Checkbox label={c.saveId} disabled />
          </Tagged>
          <Tagged name={s.disabledOn}>
            <Checkbox label={c.saveId} disabled defaultChecked />
          </Tagged>
          <Tagged name={s.invalid}>
            <div className="flex flex-col gap-2">
              <Checkbox label={c.terms} invalid errorId="kit-terms-err" />
              <p id="kit-terms-err" className="ds-group-error ps-8">
                {c.termsError}
              </p>
            </div>
          </Tagged>
        </div>
        <div className={`${grid2} mt-8`}>
          <Tagged name={c.saveIdDesc ? (locale === "en" ? "With description" : "مع وصف") : ""}>
            <div className="flex flex-col gap-4">
              <Checkbox label={c.saveId} description={c.saveIdDesc} defaultChecked />
              <Checkbox label={c.news} description={c.newsDesc} />
            </div>
          </Tagged>
          <Tagged name={`${c.group} · ${c.selectAll}`}>
            <CheckboxGroup legend={c.notifyLegend} selectAll={c.notifyAll} options={c.notify} defaultValue={["paid", "delivered"]} />
          </Tagged>
          <Tagged name={`${c.group} · ${s.invalid}`}>
            <CheckboxGroup legend={c.notifyLegend} options={c.notify.slice(0, 3)} error={c.groupError} />
          </Tagged>
        </div>
      </Block>

      <Block title={c.radio}>
        <div className={grid3}>
          <RadioGroup label={c.deliveryLabel} options={c.delivery} defaultValue="email" />
          <div className="flex flex-col gap-7">
            <Tagged name={`${s.hover} · ${s.focus}`}>
              <RadioGroup label={c.deliveryLabel} options={c.delivery.slice(0, 2)} defaultValue="email" force={{ value: "sms", state: "hover" }} />
            </Tagged>
          </div>
          <div className="flex flex-col gap-7">
            <RadioGroup label={c.currencyLabel} options={c.currency} defaultValue="egp" orientation="horizontal" />
            <Tagged name={s.focus}>
              <RadioGroup label={c.currencyLabel} options={c.currency} defaultValue="egp" orientation="horizontal" force={{ value: "egp", state: "focus" }} />
            </Tagged>
          </div>
        </div>
      </Block>

      <Block title={c.rcards}>
        <div className={grid2}>
          <Tagged name={c.titleOnly}>
            <RadioCardGroup label={c.ucLabel} options={c.uc} defaultValue="325" columns={2} />
          </Tagged>
          <Tagged name={c.titleDesc}>
            <RadioCardGroup label={c.speedLabel} options={c.speed} defaultValue="now" />
          </Tagged>
          <Tagged name={c.iconTitle}>
            <RadioCardGroup label={c.payLabel} options={c.pay.map((p) => ({ ...p, icon: payIcons[p.value] }))} defaultValue="card" force={{ value: "fawry", state: "hover" }} />
          </Tagged>
          <Tagged name={c.full}>
            <RadioCardGroup label={c.planLabel} options={c.plans.map((p) => ({ ...p, icon: <CalendarDays /> }))} defaultValue="3m" />
          </Tagged>
        </div>
      </Block>

      <Block title={c.switchTitle}>
        <div className={grid2}>
          <div className="flex flex-col gap-5">
            <Tagged name={s.on}>
              <Switch label={c.sw.orders} description={c.sw.ordersDesc} defaultChecked />
            </Tagged>
            <Tagged name={s.off}>
              <Switch label={c.sw.offers} />
            </Tagged>
            <Tagged name={s.hover}>
              <Switch label={c.sw.sounds} force="hover" />
            </Tagged>
            <Tagged name={s.focus}>
              <Switch label={c.sw.sounds} defaultChecked force="focus" />
            </Tagged>
          </div>
          <div className="flex flex-col gap-5">
            <Tagged name={s.disabledOn}>
              <Switch label={c.sw.dark} defaultChecked disabled />
            </Tagged>
            <Tagged name={s.disabledOff}>
              <Switch label={c.sw.dark} disabled />
            </Tagged>
            <Tagged name={s.loading}>
              <Switch label={c.sw.saving} description={c.sw.savingDesc} defaultChecked loading />
            </Tagged>
            <LiveSaveSwitch label={c.sw.saving} description={c.sw.savingDesc} name={locale === "en" ? "Live: saving takes a second" : "جرّبه: الحفظ يستغرق ثانية"} />
          </div>
        </div>
      </Block>
    </Section>
  );
}

/** Switch that simulates saving: busy for a second, then settles. */
function LiveSaveSwitch({ label, description, name }: { label: string; description: string; name: string }) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <Tagged name={name}>
      <Switch
        label={label}
        description={description}
        checked={on}
        loading={busy}
        onCheckedChange={(v) => {
          setBusy(true);
          setTimeout(() => {
            setOn(v);
            setBusy(false);
          }, 900);
        }}
      />
    </Tagged>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export function TabsSection({ locale }: { locale: string }) {
  const c = copy(locale);
  const iconFor: Record<string, ReactNode> = { all: <LayoutGrid aria-hidden="true" />, topup: <Zap aria-hidden="true" />, gift: <Gift aria-hidden="true" />, subs: <CalendarDays aria-hidden="true" />, deals: <Tag aria-hidden="true" /> };
  const withIcons: TabItem[] = c.items.map((i) => ({ ...i, icon: iconFor[i.value] }));
  const noCounts: TabItem[] = c.items.map(({ value, label }) => ({ value, label }));
  const states: TabItem[] = c.items.slice(0, 4).map((i, n) => ({ ...i, disabled: n === 3 }));
  const withPanels: TabItem[] = c.orderTabs.map((t) => ({ ...t, content: <p className="t-body-sm m-0">{`${t.label}: ${c.panel}`}</p> }));
  const m = c.tabs.more;
  return (
    <Section id="tabs" title={c.tabsTitle}>
      {(["track", "pills", "underline"] as const).map((v) => (
        <Block key={v} title={c.tabV[v]}>
          <div className="flex flex-col gap-7">
            {v === "underline" ? (
              <>
                <Tagged name={c.tabCases.counts}>
                  <Tabs variant={v} label={c.tabs.label} items={withPanels} defaultValue="details" moreLabels={m} />
                </Tagged>
                <Tagged name={c.tabCases.icons}>
                  <Tabs variant={v} label={c.tabs.label} items={withIcons} defaultValue="topup" moreLabels={m} />
                </Tagged>
              </>
            ) : (
              <>
                <Tagged name={c.tabCases.counts}>
                  <Tabs variant={v} label={c.tabs.label} items={c.items} defaultValue="all" moreLabels={m} />
                </Tagged>
                <Tagged name={v === "track" ? c.tabCases.icons : c.tabCases.noCount}>
                  <Tabs variant={v} label={c.tabs.label} items={v === "track" ? withIcons : noCounts} defaultValue="gift" moreLabels={m} />
                </Tagged>
              </>
            )}
            <Tagged name={c.tabCases.states}>
              <Tabs variant={v} label={c.tabs.label} items={states} defaultValue="all" moreLabels={m} force={{ value: "topup", state: "hover" }} />
            </Tagged>
            <Tagged name={c.tabCases.overflow}>
              <div className="max-w-[640px]">
                <Tabs variant={v} label={c.tabs.label} items={c.longItems} defaultValue="xbox" moreLabels={m} />
              </div>
            </Tagged>
          </div>
        </Block>
      ))}

      <Block title={c.seg}>
        <div className={grid3}>
          <Tagged name={c.segCases.two}>
            <Segmented label={c.billing.label} defaultValue="m" options={[{ value: "m", label: c.billing.m }, { value: "y", label: c.billing.y }]} />
          </Tagged>
          <Tagged name={c.segCases.three}>
            <Segmented label={c.period.label} defaultValue="w" options={[{ value: "d", label: c.period.d }, { value: "w", label: c.period.w }, { value: "m", label: c.period.m }]} />
          </Tagged>
          <Tagged name={c.segCases.iconOnly}>
            <Segmented
              label={c.view.label}
              defaultValue="grid"
              options={[
                { value: "grid", icon: <LayoutGrid aria-hidden="true" />, ariaLabel: c.view.grid },
                { value: "list", icon: <List aria-hidden="true" />, ariaLabel: c.view.list },
              ]}
            />
          </Tagged>
          <Tagged name={c.segCases.iconText}>
            <Segmented
              label={c.platform.label}
              defaultValue="mobile"
              options={[
                { value: "mobile", label: c.platform.mobile, icon: <Smartphone aria-hidden="true" /> },
                { value: "pc", label: c.platform.pc, icon: <Monitor aria-hidden="true" /> },
                { value: "console", label: c.platform.console, icon: <Gamepad2 aria-hidden="true" /> },
              ]}
            />
          </Tagged>
          <Tagged name={c.segCases.full}>
            <Segmented label={c.billing.label} block defaultValue="y" options={[{ value: "m", label: c.billing.m }, { value: "y", label: c.billing.y }]} />
          </Tagged>
          <Tagged name={`${c.segCases.disabled} · 32`}>
            <Segmented label={c.period.label} size="sm" defaultValue="d" options={[{ value: "d", label: c.period.d }, { value: "w", label: c.period.w }, { value: "m", label: c.period.m, disabled: true }]} />
          </Tagged>
        </div>
      </Block>
    </Section>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export function BadgesSection({ locale }: { locale: string }) {
  const c = copy(locale);
  const v = c.variants;
  const [platform, setPlatform] = useState("all");
  const [genres, setGenres] = useState<string[]>([c.genres[0], c.genres[3]]);
  const [applied, setApplied] = useState(c.applied);
  const [longSel, setLongSel] = useState(c.longChips[1]);
  const appliedRef = useRef<HTMLDivElement>(null);
  /** After a chip goes away, keep keyboard focus in the group: the next chip, else the last action. */
  const refocus = (i: number) =>
    requestAnimationFrame(() => {
      const root = appliedRef.current;
      if (!root) return;
      const removes = root.querySelectorAll<HTMLButtonElement>(".ds-chip__remove");
      (removes[Math.min(i, removes.length - 1)] ?? root.querySelector<HTMLButtonElement>("button"))?.focus();
    });
  return (
    <Section id="badges" title={c.badges}>
      <Block title={c.statusTitle}>
        <div className="flex flex-col gap-5">
          {(["subtle", "outline", "solid"] as const).map((variant) => (
            <Tagged key={variant} name={v[variant]}>
              <div className="flex flex-wrap gap-2">
                {c.statuses.map(([k, l]) => (
                  <StatusBadge key={k} status={k} variant={variant}>
                    {l}
                  </StatusBadge>
                ))}
              </div>
            </Tagged>
          ))}
          <Tagged name={`${v.dot} · ${c.sizes}`}>
            <div className="flex flex-wrap items-center gap-2">
              {c.statuses.slice(0, 5).map(([k, l]) => (
                <StatusBadge key={k} status={k} iconless>
                  {l}
                </StatusBadge>
              ))}
              {c.statuses.slice(0, 3).map(([k, l]) => (
                <StatusBadge key={`s${k}`} status={k} size="sm">
                  {l}
                </StatusBadge>
              ))}
            </div>
          </Tagged>
        </div>
      </Block>

      <Block title={`${c.availTitle} · ${c.promoTitle} · ${c.typeTitle}`}>
        <div className={grid3}>
          <Tagged name={c.availTitle}>
            <div className="flex flex-wrap gap-2">
              <AvailabilityBadge value="in-stock">{c.avail.in}</AvailabilityBadge>
              <AvailabilityBadge value="available" withDot>
                {c.avail.available}
              </AvailabilityBadge>
              <AvailabilityBadge value="low">{c.avail.low}</AvailabilityBadge>
              <AvailabilityBadge value="out">{c.avail.out}</AvailabilityBadge>
              <AvailabilityBadge value="unavailable">{c.avail.unavailable}</AvailabilityBadge>
            </div>
          </Tagged>
          <Tagged name={c.promoTitle}>
            <div className="flex flex-wrap gap-2">
              <PromoBadge kind="new">{c.promo.new}</PromoBadge>
              <PromoBadge kind="bestseller">{c.promo.best}</PromoBadge>
              <PromoBadge kind="popular">{c.promo.popular}</PromoBadge>
              <PromoBadge kind="offer">{c.promo.offer}</PromoBadge>
              <PromoBadge kind="discount">
                <bdi dir="ltr">{c.promo.discount}</bdi>
              </PromoBadge>
            </div>
          </Tagged>
          <Tagged name={c.typeTitle}>
            <div className="flex flex-wrap gap-2">
              <TypeBadge kind="topup">{c.types.topup}</TypeBadge>
              <TypeBadge kind="giftcard">{c.types.gift}</TypeBadge>
              <TypeBadge kind="subscription">{c.types.sub}</TypeBadge>
              <TypeBadge kind="region">{c.types.region}</TypeBadge>
              <Badge tone="navy" variant="outline" size="md">
                {c.types.platform}
              </Badge>
            </div>
          </Tagged>
        </div>
      </Block>

      <Block title={c.countersTitle}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <span className="inline-flex items-center gap-2">
            <span className="kit-label m-0">{c.counters.tab}</span>
            <Count value={12} tone="lime" />
            <Count value={6} tone="neutral" />
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="kit-label m-0">{c.counters.notif}</span>
            <Count value={3} tone="error" />
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="kit-label m-0">{c.counters.unread}</span>
            <Count value={8} />
            <Count value={24} tone="royal" />
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="kit-label m-0">{c.counters.big}</span>
            <Count value={148} tone="error" />
            <Count value={1200} max={999} />
          </span>
        </div>
      </Block>

      <Block title={c.chipsTitle}>
        <div className="flex flex-col gap-7">
          <Tagged name={c.chipCases.single}>
            <ChipGroup label={c.groupLabel}>
              {c.platforms.map((p) => (
                <Chip key={p.v} selected={platform === p.v} onSelectedChange={() => setPlatform(p.v)} count={p.n}>
                  {p.l}
                </Chip>
              ))}
            </ChipGroup>
          </Tagged>
          <Tagged name={c.chipCases.multi}>
            <ChipGroup label={c.chipCases.multi}>
              {c.genres.map((g) => (
                <Chip key={g} check selected={genres.includes(g)} onSelectedChange={(on) => setGenres((cur) => (on ? [...cur, g] : cur.filter((x) => x !== g)))}>
                  {g}
                </Chip>
              ))}
            </ChipGroup>
          </Tagged>
          <Tagged name={c.chipCases.removable}>
            <div ref={appliedRef}>
              <ChipGroup label={c.chipCases.removable}>
                {applied.map((a, i) => (
                  <RemovableChip
                    key={a}
                    removeLabel={c.remove(a)}
                    onRemove={() => {
                      setApplied((cur) => cur.filter((x) => x !== a));
                      refocus(i);
                    }}
                  >
                    {a}
                  </RemovableChip>
                ))}
                {applied.length ? (
                  <Button
                    variant="text"
                    size="sm"
                    onClick={() => {
                      setApplied([]);
                      refocus(0);
                    }}
                  >
                    {c.clearAll}
                  </Button>
                ) : (
                  <Button variant="text" size="sm" onClick={() => setApplied(c.applied)}>
                    {c.restore}
                  </Button>
                )}
              </ChipGroup>
            </div>
          </Tagged>
          <Tagged name={c.chipCases.states}>
            <ChipGroup label={c.chipCases.states}>
              <Chip force="hover">{c.chipStates.hover}</Chip>
              <Chip force="focus">{c.chipStates.focus}</Chip>
              <Chip icon={<Tag aria-hidden="true" />}>{c.chipStates.icon}</Chip>
              <Chip disabled>{c.chipStates.disabled}</Chip>
              <Chip selected disabled={false} icon={<Zap aria-hidden="true" />} count={12}>
                {c.types.topup}
              </Chip>
            </ChipGroup>
          </Tagged>
          <Tagged name={c.chipCases.scroll}>
            <ChipGroup label={c.chipCases.scroll} scroll>
              {c.longChips.map((l) => (
                <Chip key={l} selected={longSel === l} onSelectedChange={() => setLongSel(l)}>
                  {l}
                </Chip>
              ))}
            </ChipGroup>
          </Tagged>
        </div>
      </Block>
    </Section>
  );
}
