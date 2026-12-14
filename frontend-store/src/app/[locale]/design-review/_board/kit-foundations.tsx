"use client";

import { ArrowLeft, Check, ChevronDown, ChevronRight, Copy, Gamepad2, Gift, Heart, Info, Search, ShoppingCart, User, X, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { Block, Section } from "./kit-ui";

type Sw = { name: string; v: string; hex: string; note?: string };

const BRAND: Sw[] = [
  { name: "Navy", v: "--navy", hex: "#0B1F3D" },
  { name: "Deep Blue", v: "--deep-blue", hex: "#0A2D5B" },
  { name: "Royal", v: "--royal", hex: "#2E6FD6" },
  { name: "Lime", v: "--lime", hex: "#B6E63E" },
  { name: "Teal", v: "--teal", hex: "#00A88E" },
  { name: "Deep Teal", v: "--deep-teal", hex: "#072A2F" },
  { name: "Off White", v: "--off-white", hex: "#F8FAFC" },
];
const SEMANTIC: Sw[] = [
  { name: "success", v: "--success-text", hex: "#0A7A66", note: "bg #E7F6F2" },
  { name: "info", v: "--info-text", hex: "#1F56B0", note: "bg #EDF3FD" },
  { name: "warning", v: "--warning-text", hex: "#A3540A", note: "bg #FDF3E3" },
  { name: "error", v: "--error", hex: "#C0262F", note: "bg #FDEEEE" },
  { name: "selected", v: "--selected", hex: "#2E6FD6" },
  { name: "focus", v: "--focus", hex: "#2E6FD6" },
];
const TEXT: Sw[] = [
  { name: "text", v: "--text", hex: "#0B1F3D", note: "16.4:1" },
  { name: "text-2", v: "--text-2", hex: "#3E4C64", note: "8.7:1" },
  { name: "muted", v: "--text-muted", hex: "#59667D", note: "5.5:1" },
  { name: "placeholder", v: "--field-placeholder", hex: "#56637A", note: "5.3:1" },
  { name: "disabled", v: "--text-disabled", hex: "#8A95A6" },
  { name: "link", v: "--link", hex: "#2E6FD6", note: "4.8:1" },
];
const SURFACE: Sw[] = [
  { name: "page", v: "--bg-page", hex: "#F8FAFC" },
  { name: "surface", v: "--bg-surface", hex: "#FFFFFF" },
  { name: "field", v: "--field-bg", hex: "#FFFFFF" },
  { name: "inset", v: "--bg-inset", hex: "#F1F4F8" },
  { name: "hover", v: "--bg-hover", hex: "#F1F4F8" },
  { name: "selected", v: "--royal-tint", hex: "#EAF1FD" },
  { name: "lime tint", v: "--lime-tint", hex: "#F3FADF" },
];
const LINES: Sw[] = [
  { name: "control", v: "--border-control", hex: "#8592A6", note: "3.15:1" },
  { name: "control hover", v: "--border-control-hover", hex: "#5A6780" },
  { name: "border", v: "--border", hex: "#DDE3EA" },
  { name: "divider", v: "--divider", hex: "#E8ECF1" },
];

const TYPE = [
  { v: "--fs-2xs", px: 12, use: { ar: "شارات صغيرة وعدّادات", en: "Small badges, counters" } },
  { v: "--fs-xs", px: 13, use: { ar: "تعليقات وشارات", en: "Captions, badges" } },
  { v: "--fs-sm", px: 14, use: { ar: "نص مساعد ووصف", en: "Helper text, descriptions" } },
  { v: "--fs-md", px: 15, use: { ar: "عناصر التحكم والتبويبات", en: "Controls, tabs" } },
  { v: "--fs-base", px: 16, use: { ar: "النص الأساسي", en: "Body" } },
  { v: "--fs-lg", px: 17, use: { ar: "عناوين البطاقات", en: "Card titles" } },
  { v: "--fs-xl", px: 20, use: { ar: "عناوين النوافذ", en: "Dialog titles" } },
];
const SPACE = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80];
const RADII = [
  { v: "--r-check", px: "6", use: { ar: "مربع الاختيار", en: "Checkbox" } },
  { v: "--r-cell", px: "12", use: { ar: "خلايا الرمز وعناصر القوائم", en: "Code cells, menu items" } },
  { v: "--r-alert", px: "16", use: { ar: "التنبيهات والإشعارات", en: "Alerts, toasts" } },
  { v: "--r-card", px: "18", use: { ar: "البطاقات والقوائم", en: "Cards, menus" } },
  { v: "--r-multi", px: "20", use: { ar: "الحقول متعددة الأسطر", en: "Multi-line fields" } },
  { v: "--r-overlay", px: "24", use: { ar: "النوافذ والألواح", en: "Dialogs, drawers" } },
  { v: "--r-pill", px: "9999", use: { ar: "الأزرار والحقول والشارات", en: "Buttons, inputs, badges" } },
];
const HEIGHTS = [
  { v: "--h-badge-sm", px: 24 },
  { v: "--h-badge", px: 28 },
  { v: "--h-sm", px: 32 },
  { v: "--h-chip", px: 36 },
  { v: "--h-md / --h-tab", px: 40 },
  { v: "--h-lg / --field-h", px: 44 },
  { v: "--h-row", px: 56 },
];
const MOTION = [
  { v: "--t-fast", ms: 120, use: { ar: "التمرير واللون", en: "Hover, colour" } },
  { v: "--t-base", ms: 180, use: { ar: "التبديل والقوائم", en: "Toggles, menus" } },
  { v: "--t-slow", ms: 260, use: { ar: "النوافذ والألواح", en: "Overlays" } },
];
const LAYERS = [
  ["--z-sticky", 20],
  ["--z-dropdown", 50],
  ["--z-overlay", 60],
  ["--z-modal", 61],
  ["--z-popover", 70],
  ["--z-toast", 80],
  ["--z-tooltip", 90],
] as const;
const BPS = [
  ["320", { ar: "أصغر موبايل مدعوم", en: "Smallest supported phone" }],
  ["480 · --bp-sm", { ar: "أزرار النوافذ تتكدّس تحته", en: "Dialog actions stack below" }],
  ["640", { ar: "الجداول تتحول لبطاقات، التوست في الأعلى", en: "Tables become cards; toasts move to top" }],
  ["768 · --bp-md", { ar: "تابلت", en: "Tablet" }],
  ["1024 · --bp-lg", { ar: "شبكات من عمودين", en: "Two-column grids" }],
  ["1280 · --bp-xl", { ar: "سطح المكتب", en: "Desktop" }],
] as const;

const T = {
  ar: {
    title: "الأساس: الرموز التصميمية",
    brand: "ألوان العلامة (معتمدة)",
    semantic: "ألوان الحالات",
    text: "ألوان النص",
    surface: "الخلفيات والأسطح",
    lines: "الحدود",
    type: "الخط والأحجام",
    typeNote: "Changa للعناوين الكبيرة، Cairo لكل ما عداها. الأوزان: 400 · 500 · 600 · 700. ارتفاع السطر: 1.35 · 1.5 · 1.7",
    sample: "شحن الألعاب في دقيقة",
    space: "المسافات (أساس 4px)",
    radius: "الحواف",
    heights: "ارتفاعات المكوّنات",
    icons: "الأيقونات",
    iconNote: "Lucide بسماكة 1.75 (2 داخل التنبيهات والأزرار الصغيرة). الأحجام 14 · 16 · 20 · 24. أيقونات الاتجاه فقط تنعكس في العربية.",
    mirrored: "تنعكس",
    fixed: "لا تنعكس",
    elevation: "الارتفاع والظل",
    elevationNames: ["مستوى 1: بطاقات وأزرار", "مستوى 2: قوائم وإشعارات", "مستوى 3: نوافذ"],
    focus: "التركيز",
    focusNote: "حلقة ملكية 2px بفاصل أبيض لكل عنصر. الحقول: حد ملكي 2px بلا توهّج.",
    motion: "الحركة",
    motionNote: "كل الحركة تتوقف تقريبًا مع تفضيل تقليل الحركة.",
    bps: "نقاط التحول",
    layers: "طبقات الظهور",
  },
  en: {
    title: "Foundations: design tokens",
    brand: "Brand colours (approved)",
    semantic: "Status colours",
    text: "Text colours",
    surface: "Backgrounds and surfaces",
    lines: "Borders",
    type: "Type and sizes",
    typeNote: "Changa for large titles, Cairo for everything else. Weights 400 · 500 · 600 · 700. Line heights 1.35 · 1.5 · 1.7",
    sample: "Game top-ups in a minute",
    space: "Spacing (4px base)",
    radius: "Radius",
    heights: "Component heights",
    icons: "Icons",
    iconNote: "Lucide at 1.75 stroke (2 inside alerts and small buttons). Sizes 14 · 16 · 20 · 24. Only directional icons mirror in Arabic.",
    mirrored: "Mirror",
    fixed: "Never mirror",
    elevation: "Elevation",
    elevationNames: ["Level 1: cards, buttons", "Level 2: menus, toasts", "Level 3: dialogs"],
    focus: "Focus",
    focusNote: "A 2px royal ring with a white gap on every control. Inputs: a 2px royal border, no glow.",
    motion: "Motion",
    motionNote: "All motion is reduced to almost nothing when the user prefers reduced motion.",
    bps: "Breakpoints",
    layers: "Stacking layers",
  },
};

function Swatches({ items }: { items: Sw[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s) => (
        <div key={s.v + s.name} className="kit-swatch">
          <i style={{ background: `var(${s.v})` }} />
          <span className="min-w-0">
            <b>{s.name}</b>
            <span className="kit-code block">
              {s.hex} · {s.v}
              {s.note ? ` · ${s.note}` : ""}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-center gap-2 border-t border-[var(--divider)] py-3 first:border-t-0 first:pt-0 sm:grid-cols-[180px_minmax(0,1fr)]">
      <span className="kit-code">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Foundations({ locale }: { locale: string }) {
  const t = locale === "en" ? T.en : T.ar;
  const L = locale === "en" ? "en" : "ar";
  return (
    <Section id="tokens" title={t.title}>
      <Block title={t.brand}>
        <Swatches items={BRAND} />
      </Block>
      <Block title={t.semantic}>
        <Swatches items={SEMANTIC} />
      </Block>
      <Block title={t.text}>
        <Swatches items={TEXT} />
      </Block>
      <Block title={t.surface}>
        <Swatches items={SURFACE} />
      </Block>
      <Block title={t.lines}>
        <Swatches items={LINES} />
      </Block>

      <Block title={t.type}>
        <p className="t-body-sm m-0 mb-4">{t.typeNote}</p>
        <p className="t-display m-0">{t.sample}</p>
        <div className="mt-4">
          {TYPE.map((x) => (
            <Row key={x.v} label={`${x.v} · ${x.px}px`}>
              <span style={{ fontSize: x.px, fontWeight: 600 }}>{x.use[L]}</span>
            </Row>
          ))}
        </div>
      </Block>

      <Block title={t.space}>
        <div className="flex flex-col gap-2">
          {SPACE.map((n) => (
            <div key={n} className="flex items-center gap-3">
              <span className="kit-code w-14 shrink-0">{n}px</span>
              <span className="h-3 rounded-full bg-[var(--royal)]" style={{ width: n * 2 }} />
            </div>
          ))}
        </div>
      </Block>

      <Block title={t.radius}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RADII.map((r) => (
            <div key={r.v} className="flex items-center gap-3">
              <span className="block h-12 w-16 shrink-0 bg-[var(--royal-tint)]" style={{ borderRadius: `var(${r.v})`, boxShadow: "inset 0 0 0 1.5px var(--royal)" }} />
              <span className="min-w-0">
                <b className="block text-[14px]">{r.use[L]}</b>
                <span className="kit-code">
                  {r.v} · {r.px}
                </span>
              </span>
            </div>
          ))}
        </div>
      </Block>

      <Block title={t.heights}>
        <div className="flex flex-wrap items-end gap-3">
          {HEIGHTS.map((h) => (
            <div key={h.v} className="flex flex-col items-center gap-2">
              <span className="block w-14 rounded-full bg-[var(--royal-tint)]" style={{ height: h.px, boxShadow: "inset 0 0 0 1px rgb(46 111 214 / 0.3)" }} />
              <span className="kit-code text-center">
                {h.px}
                <br />
                {h.v}
              </span>
            </div>
          ))}
        </div>
      </Block>

      <Block title={t.icons}>
        <p className="t-body-sm m-0 mb-4">{t.iconNote}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <span className="kit-label m-0">{t.mirrored}</span>
          <ChevronRight className="ds-dir size-5" aria-hidden="true" />
          <ArrowLeft className="ds-dir size-5" aria-hidden="true" />
          <span className="kit-label m-0">{t.fixed}</span>
          {[Search, X, Check, ChevronDown, Info, Copy, Heart, ShoppingCart, User, Gift, Gamepad2, Zap].map((I, i) => (
            <I key={i} className="size-5" strokeWidth={1.75} aria-hidden="true" />
          ))}
        </div>
        <div className="mt-4 flex items-end gap-4">
          {[14, 16, 20, 24].map((s) => (
            <span key={s} className="flex flex-col items-center gap-1">
              <Gamepad2 width={s} height={s} strokeWidth={1.75} aria-hidden="true" />
              <span className="kit-code">{s}</span>
            </span>
          ))}
        </div>
      </Block>

      <Block title={t.elevation}>
        <div className="grid gap-4 sm:grid-cols-3">
          {["--shadow-1", "--shadow-2", "--shadow-3"].map((v, i) => (
            <div key={v} className="grid h-24 place-items-center rounded-[18px] bg-white text-center" style={{ boxShadow: `var(${v})` }}>
              <span>
                <b className="block text-[14px]">{t.elevationNames[i]}</b>
                <span className="kit-code">{v}</span>
              </span>
            </div>
          ))}
        </div>
      </Block>

      <Block title={t.focus}>
        <p className="t-body-sm m-0 mb-4">{t.focusNote}</p>
        <div className="flex flex-wrap items-center gap-5">
          <span className="ds-btn" data-variant="primary" data-force="focus">
            <span className="ds-btn__label">{locale === "en" ? "Button" : "زر"}</span>
          </span>
          <span className="ds-check" data-state="checked" style={{ outline: "2px solid var(--royal)", outlineOffset: 2 }} aria-hidden="true">
            <Check className="size-3.5" strokeWidth={3} />
          </span>
          <span className="block h-11 w-48 rounded-full bg-white" style={{ boxShadow: "inset 0 0 0 2px var(--royal)" }} aria-hidden="true" />
        </div>
      </Block>

      <Block title={t.motion}>
        <p className="t-body-sm m-0 mb-3">{t.motionNote}</p>
        {MOTION.map((m) => (
          <Row key={m.v} label={`${m.v} · ${m.ms}ms`}>
            {m.use[L]}
          </Row>
        ))}
        <Row label="--ease-out">cubic-bezier(0.2, 0.8, 0.2, 1)</Row>
      </Block>

      <Block title={t.bps}>
        {BPS.map(([v, use]) => (
          <Row key={v} label={`${v}px`}>
            {use[L]}
          </Row>
        ))}
      </Block>

      <Block title={t.layers}>
        <div className="flex flex-wrap gap-2">
          {LAYERS.map(([v, n]) => (
            <span key={v} className="ds-badge" data-tone="navy" data-variant="outline">
              {v} · {n}
            </span>
          ))}
        </div>
      </Block>
    </Section>
  );
}
