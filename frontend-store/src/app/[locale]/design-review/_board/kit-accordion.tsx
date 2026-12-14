"use client";

import { CreditCard, Gamepad2, Globe2, Info, ListChecks, Plus, Receipt, ScrollText, Ticket } from "lucide-react";
import { useState } from "react";
import { Accordion, type AccordionItemData } from "@/components/ds/accordion";
import { StatusBadge } from "@/components/ds/badge";
import { Button } from "@/components/ds/button";
import { Checkbox } from "@/components/ds/choice";
import { KeyValue, Price } from "@/components/ds/display";
import { Illustration } from "@/components/ds/illustrations";
import { Ltr } from "@/components/ds/root";
import { Block, grid2, Section, Tagged } from "./kit-ui";

/* Mock content only. No delivery times, refund rules or guarantees are stated here. */
const T = {
  ar: {
    section: "الأكورديون",
    intro: "مكوّن GameArc المميز: كل عنصر بلاطة دائرية الزوايا. عند الفتح ترتفع البلاطة إلى الأبيض، ويتحول المؤشر الدائري إلى قرص ليموني تنطوي فيه علامة + إلى −. المحتوى يبدأ من عمود العنوان.",
    v: { a: "أ. الأسئلة الشائعة (الأساسي)", b: "ب. مضغوط: الفلاتر والإعدادات", c: "ج. مجمّع في حاوية واحدة", d: "د. محتوى غني", e: "هـ. ملخّص" },
    statesTitle: "الحالات",
    headersTitle: "أشكال الرأس",
    behaviourTitle: "السلوك",
    contextsTitle: "في سياقها",
    st: { collapsed: "مغلق", expanded: "مفتوح", hover: "مرور المؤشر", pressed: "ضغط", focus: "تركيز لوحة المفاتيح", disabled: "معطّل" },
    hd: { text: "نص فقط", icon: "أيقونة ونص", sub: "عنوان وسطر ثانٍ", count: "عنوان وعدد", status: "عنوان وحالة", trailing: "عنوان وقيمة في النهاية" },
    bh: { single: "عنصر واحد مفتوح في كل مرة", multiple: "عدة عناصر مفتوحة", collapsedAll: "كلها مغلقة في البداية", long: "عناوين طويلة ومختلطة", dynamic: "محتوى يتغير" },
    faq: [
      { t: "كيف أعرف أن البطاقة تناسب حسابي؟", b: "تظهر منطقة البطاقة في صفحة المنتج. تأكد أنها تطابق منطقة حسابك في المنصة قبل الشراء، فبعض البطاقات لا تعمل خارج منطقتها." },
      { t: "أين أجد الكود بعد الشراء؟", b: "يظهر الكود في صفحة الطلب بعد تأكيد الدفع، ويمكنك نسخه من هناك أو إرساله إلى بريدك." },
      { t: "ما الفرق بين بطاقة الهدية والشحن المباشر؟", b: "بطاقة الهدية كود تُدخله بنفسك في المنصة. الشحن المباشر يضيف الرصيد إلى حسابك في اللعبة باستخدام معرّف اللاعب، دون كود." },
      { t: "ما طرق الدفع المتاحة؟", b: "تظهر طرق الدفع المتاحة لطلبك في صفحة الدفع، مع أي رسوم قبل التأكيد." },
    ],
    filters: {
      title: "الفلاتر",
      platform: "المنصة",
      platforms: ["PlayStation", "Xbox", "Steam", "Nintendo"],
      region: "المنطقة",
      regions: ["عالمية", "الولايات المتحدة", "الإمارات", "السعودية"],
      type: "نوع المنتج",
      types: ["بطاقات هدايا", "شحن ألعاب", "اشتراكات"],
      selected: (n: number) => `${n} محدد`,
      show: "عرض النتائج",
      clear: "مسح الكل",
    },
    product: {
      desc: { t: "عن المنتج", b: "بطاقة رقمية تضيف 50 دولارًا إلى محفظة حساب PlayStation Store الأمريكي. تستخدمها لشراء الألعاب والإضافات والاشتراكات." },
      redeem: { t: "طريقة الاستخدام", steps: ["افتح PlayStation Store من جهازك أو التطبيق.", "اختر «استرداد الرموز» من قائمة الحساب.", "أدخل الكود كما يظهر في صفحة الطلب."] },
      region: { t: "المنطقة والمتطلبات", b: "تعمل مع حسابات الولايات المتحدة فقط. تحتاج إلى حساب PlayStation Network." },
      terms: { t: "شروط الجهة المصدرة", b: "يخضع استخدام البطاقة لشروط Sony Interactive Entertainment." },
    },
    topup: {
      t: "كيف تشحن ببجي موبايل",
      sub: "3 خطوات · معرّف اللاعب مطلوب",
      intro: "الشحن المباشر يضيف الشدّات (UC) إلى حسابك باستخدام معرّف اللاعب، دون كود.",
      steps: ["اختر الباقة المناسبة.", "اكتب معرّف اللاعب وتحقق منه.", "أكمل الدفع، وتابع حالة الطلب من صفحته."],
      figure: "مثال توضيحي لمكان المعرّف داخل اللعبة",
      link: "اقرأ المزيد عن معرّف اللاعب",
      cta: "ابدأ الشحن",
      nestedTitle: "أين أجد المعرّف؟",
      nested: [
        { t: "ببجي موبايل", b: "اضغط على صورتك أعلى الشاشة، والمعرّف هو الرقم تحت اسمك." },
        { t: "فري فاير", b: "افتح الملف الشخصي، والمعرّف بجانب كلمة ID." },
      ],
    },
    order: {
      t: "ملخص الطلب",
      sub: "3 منتجات",
      items: [
        ["بطاقة PlayStation 50$", 2450],
        ["660 UC لببجي موبايل", 449],
        ["اشتراك Game Pass شهر", 520],
      ],
      subtotal: "المجموع الفرعي",
      fee: "رسوم وسيلة الدفع",
      total: "الإجمالي",
      status: "قيد التنفيذ",
      payment: { t: "الدفع", trailing: "محفظة إلكترونية", b: "رقم المحفظة ينتهي بـ 78." },
      delivery: { t: "التسليم", b: "الأكواد في صفحة الطلب، ونسخة على البريد المسجل." },
    },
    long: [
      { t: "هل يمكنني استخدام بطاقة PlayStation Store الأمريكية على حساب مسجّل في منطقة الشرق الأوسط؟", b: "لا. البطاقة تعمل مع الحسابات الأمريكية فقط." },
      { t: "Is the Steam Wallet card added in USD or in my account currency?", b: "It's added in your account currency at Steam's rate." },
      { t: "ما الفرق بين Game Pass Ultimate و PC Game Pass؟", b: "يختلف ما يشمله كل اشتراك؛ التفاصيل في صفحة كل منتج." },
    ],
    dyn: { t: "حسابات اللاعبين المحفوظة", sub: (n: number) => `${n} حساب`, add: "إضافة حساب تجريبي", accounts: ["Mariam_GA · ببجي موبايل", "Omar.FF · فري فاير", "Lina_ML · موبايل ليجندز", "Yousef22 · ببجي موبايل"] },
    sample: { t: "متى أحتاج إلى معرّف اللاعب؟", b: "في الشحن المباشر فقط. بطاقات الهدايا لا تحتاج إليه." },
    count: (n: number) => `${n} محدد`,
    rules: "كل رأس عنوان (h3) بداخله زر يحمل aria-expanded و aria-controls، والمحتوى منطقة مسمّاة باسم الرأس. الأسهم و Home و End تتنقل بين الرؤوس. لا توجد أزرار أخرى داخل الرأس. الارتفاع يتحرك بقياس المحتوى الفعلي فلا يُقص شيء، ومع تقليل الحركة يُفتح مباشرة.",
  },
  en: {
    section: "Accordion",
    intro: "The signature GameArc component: every item is a rounded tile. Opening lifts the tile to white and turns the round indicator into a lime disc whose plus folds into a minus. The content starts at the title column.",
    v: { a: "A. Signature FAQ", b: "B. Compact: filters and settings", c: "C. Grouped in one container", d: "D. Rich content", e: "E. Summary" },
    statesTitle: "States",
    headersTitle: "Header configurations",
    behaviourTitle: "Behaviour",
    contextsTitle: "In context",
    st: { collapsed: "Collapsed", expanded: "Expanded", hover: "Hover", pressed: "Pressed", focus: "Keyboard focus", disabled: "Disabled" },
    hd: { text: "Text only", icon: "Icon and text", sub: "Title and subtitle", count: "Title and count", status: "Title and status", trailing: "Title and trailing value" },
    bh: { single: "One open at a time", multiple: "Several open", collapsedAll: "All collapsed at first", long: "Long and mixed headings", dynamic: "Changing content" },
    faq: [
      { t: "How do I know a card works with my account?", b: "The card's region is shown on the product page. Make sure it matches your account's region on the platform before you buy; some cards don't work outside their region." },
      { t: "Where do I find my code after buying?", b: "The code appears on the order page once payment is confirmed. You can copy it there or send it to your email." },
      { t: "What's the difference between a gift card and a direct top-up?", b: "A gift card is a code you enter on the platform yourself. A direct top-up adds the balance to your game account using your Player ID, with no code." },
      { t: "Which payment methods can I use?", b: "The methods available for your order are shown on the payment page, with any fee, before you confirm." },
    ],
    filters: {
      title: "Filters",
      platform: "Platform",
      platforms: ["PlayStation", "Xbox", "Steam", "Nintendo"],
      region: "Region",
      regions: ["Global", "United States", "UAE", "Saudi Arabia"],
      type: "Product type",
      types: ["Gift cards", "Game top-ups", "Subscriptions"],
      selected: (n: number) => `${n} selected`,
      show: "Show results",
      clear: "Clear all",
    },
    product: {
      desc: { t: "About this product", b: "A digital card that adds $50 to a US PlayStation Store wallet. Use it for games, add-ons and subscriptions." },
      redeem: { t: "How to redeem", steps: ["Open PlayStation Store on your console or the app.", "Choose “Redeem codes” from the account menu.", "Enter the code shown on your order page."] },
      region: { t: "Region and requirements", b: "Works with US accounts only. Requires a PlayStation Network account." },
      terms: { t: "Issuer terms", b: "Use of the card is subject to Sony Interactive Entertainment's terms." },
    },
    topup: {
      t: "How to top up PUBG Mobile",
      sub: "3 steps · Player ID required",
      intro: "A direct top-up adds UC to your account using your Player ID, with no code.",
      steps: ["Choose a package.", "Enter your Player ID and verify it.", "Complete payment and follow the order from its page."],
      figure: "Illustration of where the ID sits in the game",
      link: "Read more about Player IDs",
      cta: "Start top-up",
      nestedTitle: "Where do I find my ID?",
      nested: [
        { t: "PUBG Mobile", b: "Tap your avatar at the top; the ID is the number under your name." },
        { t: "Free Fire", b: "Open your profile; the ID is next to “ID”." },
      ],
    },
    order: {
      t: "Order summary",
      sub: "3 items",
      items: [
        ["PlayStation card $50", 2450],
        ["PUBG Mobile 660 UC", 449],
        ["Game Pass, 1 month", 520],
      ],
      subtotal: "Subtotal",
      fee: "Payment method fee",
      total: "Total",
      status: "Processing",
      payment: { t: "Payment", trailing: "Mobile wallet", b: "Wallet number ending in 78." },
      delivery: { t: "Delivery", b: "Codes on the order page, with a copy to your registered email." },
    },
    long: [
      { t: "Can I use a US PlayStation Store card on an account registered in the Middle East region?", b: "No. The card only works with US accounts." },
      { t: "هل تُضاف قيمة بطاقة Steam بالدولار أم بعملة حسابي؟", b: "تُضاف بعملة حسابك حسب سعر Steam." },
      { t: "What's the difference between Game Pass Ultimate and PC Game Pass?", b: "Each plan includes different things; see each product page for details." },
    ],
    dyn: { t: "Saved player accounts", sub: (n: number) => `${n} accounts`, add: "Add a sample account", accounts: ["Mariam_GA · PUBG Mobile", "Omar.FF · Free Fire", "Lina_ML · Mobile Legends", "Yousef22 · PUBG Mobile"] },
    sample: { t: "When do I need a Player ID?", b: "Only for direct top-ups. Gift cards don't need one." },
    count: (n: number) => `${n} selected`,
    rules: "Each header is a heading (h3) holding a button with aria-expanded and aria-controls; the panel is a region named by its header. Arrow keys, Home and End move between headers. No other controls sit inside the header. Height animates from the measured content, so nothing is clipped, and reduced motion opens it instantly.",
  },
};

type Copy = typeof T.ar;

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="ds-steps">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  );
}

function FilterGroup({ options, picked, onChange }: { options: string[]; picked: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-col gap-1">
      {options.map((o) => (
        <Checkbox key={o} label={o} checked={picked.includes(o)} onCheckedChange={(v) => onChange(v === true ? [...picked, o] : picked.filter((x) => x !== o))} />
      ))}
    </div>
  );
}

function MobileFilters({ c }: { c: Copy }) {
  const f = c.filters;
  const [platform, setPlatform] = useState<string[]>(["PlayStation"]);
  const [region, setRegion] = useState<string[]>([]);
  const [type, setType] = useState<string[]>([f.types[0], f.types[1]]);
  const items: AccordionItemData[] = [
    { id: "platform", title: f.platform, count: platform.length || undefined, content: <FilterGroup options={f.platforms} picked={platform} onChange={setPlatform} /> },
    { id: "region", title: f.region, count: region.length || undefined, content: <FilterGroup options={f.regions} picked={region} onChange={setRegion} /> },
    { id: "type", title: f.type, count: type.length || undefined, content: <FilterGroup options={f.types} picked={type} onChange={setType} /> },
  ];
  return (
    <div className="kit-filter-panel">
      <p className="kit-filter-panel__title">{f.title}</p>
      <Accordion variant="compact" multiple defaultOpen={["platform"]} items={items} countLabel={f.selected} />
      <div className="kit-filter-panel__foot">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setPlatform([]);
            setRegion([]);
            setType([]);
          }}
        >
          {f.clear}
        </Button>
        <Button size="sm">{f.show}</Button>
      </div>
    </div>
  );
}

function DynamicDemo({ c }: { c: Copy }) {
  const [n, setN] = useState(1);
  const d = c.dyn;
  return (
    <Accordion
      defaultOpen="dyn"
      items={[
        {
          id: "dyn",
          title: d.t,
          subtitle: d.sub(n),
          content: (
            <div className="flex flex-col items-start gap-3">
              <ul>
                {d.accounts.slice(0, n).map((a) => (
                  <li key={a}>
                    <Ltr>{a.split(" · ")[0]}</Ltr> · {a.split(" · ")[1]}
                  </li>
                ))}
              </ul>
              <Button variant="outline" size="sm" icon={<Plus aria-hidden="true" />} disabled={n >= d.accounts.length} onClick={() => setN((x) => x + 1)}>
                {d.add}
              </Button>
            </div>
          ),
        },
      ]}
    />
  );
}

export function AccordionSection({ locale }: { locale: string }) {
  const c: Copy = locale === "en" ? (T.en as Copy) : T.ar;
  const money = (n: number, size: "sm" | "md" = "sm") => <Price locale={locale} amount={n} size={size} wasLabel="" nowLabel="" />;
  const faq: AccordionItemData[] = c.faq.map((q, i) => ({ id: `q${i}`, title: q.t, content: <p>{q.b}</p> }));
  const one = (over: Partial<AccordionItemData>): AccordionItemData[] => [{ id: "s", title: c.sample.t, content: <p>{c.sample.b}</p>, ...over }];
  const p = c.product;
  const tu = c.topup;
  const o = c.order;
  const subtotal = o.items.reduce((s, [, v]) => s + (v as number), 0);

  const productItems: AccordionItemData[] = [
    { id: "desc", icon: <Info />, title: p.desc.t, content: <p>{p.desc.b}</p> },
    { id: "redeem", icon: <ListChecks />, title: p.redeem.t, content: <Steps items={p.redeem.steps} /> },
    { id: "region", icon: <Globe2 />, title: p.region.t, content: <p>{p.region.b}</p> },
    { id: "terms", icon: <ScrollText />, title: p.terms.t, content: <p>{p.terms.b}</p> },
  ];

  const richItems: AccordionItemData[] = [
    {
      id: "topup",
      icon: <Gamepad2 />,
      title: tu.t,
      subtitle: tu.sub,
      content: (
        <div className="ds-acc-rich">
          <p>{tu.intro}</p>
          <Steps items={tu.steps} />
          <figure className="ds-acc-figure">
            <Illustration name="player-id" className="kit-acc-art" />
            <figcaption>{tu.figure}</figcaption>
          </figure>
          <Accordion headingLevel={4} items={tu.nested.map((x, i) => ({ id: `n${i}`, title: x.t, content: <p>{x.b}</p> }))} />
          <p>
            <a href="#float">{tu.link}</a>
          </p>
          <div className="ds-acc-actions">
            <Button size="sm">{tu.cta}</Button>
          </div>
        </div>
      ),
    },
    {
      id: "giftcard",
      icon: <Ticket />,
      title: c.faq[2].t,
      content: (
        <div className="ds-acc-rich">
          <ul>
            <li>
              <strong>{locale === "en" ? "Gift card: " : "بطاقة الهدية: "}</strong>
              {locale === "en" ? "a code you redeem on the platform." : "كود تستخدمه بنفسك في المنصة."}
            </li>
            <li>
              <strong>{locale === "en" ? "Direct top-up: " : "الشحن المباشر: "}</strong>
              {locale === "en" ? "the balance goes to your game account using your Player ID." : "الرصيد يصل إلى حسابك في اللعبة بمعرّف اللاعب."}
            </li>
          </ul>
        </div>
      ),
    },
  ];

  const summaryItems: AccordionItemData[] = [
    {
      id: "items",
      icon: <Receipt />,
      title: o.t,
      subtitle: o.sub,
      trailing: money(subtotal + 15, "md"),
      content: (
        <KeyValue
          rows={[
            ...o.items.map(([k, v]) => ({ key: k as string, value: money(v as number) })),
            { key: o.subtotal, value: money(subtotal) },
            { key: o.fee, value: money(15) },
            { key: o.total, value: money(subtotal + 15), total: true },
          ]}
        />
      ),
    },
    { id: "pay", icon: <CreditCard />, title: o.payment.t, trailing: o.payment.trailing, content: <p>{o.payment.b}</p> },
    {
      id: "delivery",
      title: o.delivery.t,
      status: (
        <StatusBadge status="processing" size="sm">
          {o.status}
        </StatusBadge>
      ),
      content: <p>{o.delivery.b}</p>,
    },
  ];

  return (
    <Section id="accordion" title={c.section}>
      <p className="t-body-sm m-0 mb-6 max-w-[75ch]">{c.intro}</p>

      <Block title={c.v.a}>
        <div className="max-w-[760px]">
          <Accordion items={faq} defaultOpen="q0" />
        </div>
      </Block>

      <Block title={c.statesTitle}>
        <div className={grid2}>
          <Tagged name={c.st.collapsed}>
            <Accordion items={one({})} />
          </Tagged>
          <Tagged name={c.st.expanded}>
            <Accordion items={one({})} defaultOpen="s" />
          </Tagged>
          <Tagged name={c.st.hover}>
            <Accordion items={one({ force: "hover" })} />
          </Tagged>
          <Tagged name={c.st.pressed}>
            <Accordion items={one({ force: "pressed" })} />
          </Tagged>
          <Tagged name={c.st.focus}>
            <Accordion items={one({ force: "focus" })} />
          </Tagged>
          <Tagged name={c.st.disabled}>
            <Accordion items={one({ disabled: true })} />
          </Tagged>
        </div>
      </Block>

      <Block title={c.headersTitle}>
        <div className={grid2}>
          <Tagged name={c.hd.text}>
            <Accordion items={one({ id: "h1" })} />
          </Tagged>
          <Tagged name={c.hd.icon}>
            <Accordion items={one({ id: "h2", icon: <Gamepad2 /> })} />
          </Tagged>
          <Tagged name={c.hd.sub}>
            <Accordion items={[{ id: "h3", title: tu.t, subtitle: tu.sub, content: <Steps items={tu.steps} /> }]} />
          </Tagged>
          <Tagged name={c.hd.count}>
            <Accordion items={[{ id: "h4", title: c.filters.platform, count: 2, content: <p>PlayStation, Xbox</p> }]} countLabel={c.count} />
          </Tagged>
          <Tagged name={c.hd.status}>
            <Accordion items={[summaryItems[2]]} />
          </Tagged>
          <Tagged name={c.hd.trailing}>
            <Accordion items={[summaryItems[1]]} />
          </Tagged>
        </div>
      </Block>

      <Block title={`${c.v.b} · ${c.v.c}`}>
        <div className={grid2}>
          <Tagged name={c.v.b}>
            <MobileFilters c={c} />
          </Tagged>
          <Tagged name={c.v.c}>
            <Accordion variant="grouped" items={productItems} defaultOpen="redeem" />
          </Tagged>
        </div>
      </Block>

      <Block title={`${c.v.d} · ${c.v.e}`}>
        <div className={grid2}>
          <Tagged name={c.v.d}>
            <Accordion variant="rich" items={richItems} defaultOpen="topup" />
          </Tagged>
          <Tagged name={c.v.e}>
            <Accordion variant="summary" items={summaryItems} multiple defaultOpen={["items"]} />
          </Tagged>
        </div>
      </Block>

      <Block title={c.behaviourTitle}>
        <div className={grid2}>
          <Tagged name={c.bh.single}>
            <Accordion items={faq.slice(0, 3)} defaultOpen="q1" />
          </Tagged>
          <Tagged name={c.bh.multiple}>
            <Accordion items={faq.slice(0, 3)} multiple defaultOpen={["q0", "q2"]} />
          </Tagged>
          <Tagged name={c.bh.collapsedAll}>
            <Accordion items={faq.slice(1, 4)} />
          </Tagged>
          <Tagged name={c.bh.long}>
            <Accordion items={c.long.map((x, i) => ({ id: `l${i}`, title: x.t, content: <p>{x.b}</p> }))} defaultOpen="l0" />
          </Tagged>
          <Tagged name={c.bh.dynamic}>
            <DynamicDemo c={c} />
          </Tagged>
        </div>
        <p className="t-body-sm m-0 mt-6 max-w-[75ch]">{c.rules}</p>
      </Block>
    </Section>
  );
}
