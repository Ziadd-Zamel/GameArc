"use client";

import { ChevronRight, Heart, MoreHorizontal, Plus, Search, Share2 } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Button, IconButton } from "@/components/ds/button";
import { Toaster } from "@/components/ds/toast";
import { DsRoot } from "@/components/ds/root";
import { Link } from "@/i18n/navigation";
import { getBoardCopy, type BoardCopy } from "./copy";
import { InputsSection } from "./inputs-section";
import { BadgesSection, SelectionSection, TabsSection } from "./kit-controls";
import { DataSection } from "./kit-data";
import { FeedbackSection, StatesSection } from "./kit-feedback";
import { AccordionSection } from "./kit-accordion";
import { DialogsSection } from "./kit-dialogs";
import { EmptySection } from "./kit-empty";
import { FloatSection } from "./kit-float";
import { Foundations } from "./kit-foundations";
import { ToastsSection } from "./kit-toasts";
import { NavigationSection, OverlaysSection } from "./kit-nav";
import { Section } from "./kit-ui";

/** Forward points left in Arabic, right in English (mirrored by .ds-dir). */
const Forward = () => <ChevronRight className="ds-dir" aria-hidden="true" />;

const NAV = {
  ar: [
    ["tokens", "الأساس"],
    ["buttons", "الأزرار"],
    ["inputs", "الحقول"],
    ["selection", "الاختيار"],
    ["tabs", "التبويبات"],
    ["badges", "الشارات"],
    ["feedback", "التنبيهات"],
    ["toasts", "الإشعارات"],
    ["dialogs", "النوافذ الحوارية"],
    ["empty", "الحالات الفارغة"],
    ["float", "التلميحات"],
    ["accordion", "الأكورديون"],
    ["navigation", "التنقّل"],
    ["overlays", "الألواح"],
    ["states", "التحميل"],
    ["data", "البيانات"],
  ],
  en: [
    ["tokens", "Foundations"],
    ["buttons", "Buttons"],
    ["inputs", "Inputs"],
    ["selection", "Selection"],
    ["tabs", "Tabs"],
    ["badges", "Badges"],
    ["feedback", "Alerts"],
    ["toasts", "Toasts"],
    ["dialogs", "Dialogs"],
    ["empty", "Empty states"],
    ["float", "Tooltips"],
    ["accordion", "Accordion"],
    ["navigation", "Navigation"],
    ["overlays", "Panels"],
    ["states", "Loading"],
    ["data", "Data"],
  ],
} as const;

/** The storefront UI kit: every foundational component with its variants and states, in one page. */
export function Board({ locale }: { locale: string }) {
  const t = getBoardCopy(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";
  const nav = locale === "en" ? NAV.en : NAV.ar;

  return (
    <DsRoot dir={dir} lang={locale} className="min-h-screen bg-[var(--bg-page)]">
      <Toaster label={locale === "en" ? "Notifications" : "الإشعارات"} closeLabel={locale === "en" ? "Dismiss" : "إغلاق"}>
        <header className="border-b border-[var(--divider)] bg-white">
          <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-5 py-4 sm:px-8">
            <Image src="/brand/logo-lockup.png" alt="GameArc" width={773} height={202} className="h-9 w-[138px] max-w-none sm:h-10 sm:w-[153px]" priority />
            <span className="t-caption hidden sm:inline">{t.title}</span>
            <Link href="/design-review" locale={locale === "ar" ? "en" : "ar"} className="ds-btn ms-auto" data-variant="outline" data-size="sm">
              <span className="ds-btn__label">{t.switchLang}</span>
            </Link>
          </div>
        </header>

        <nav className="kit-nav" aria-label={locale === "en" ? "Kit sections" : "أقسام المكتبة"}>
          <ul>
            {nav.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 pt-6 pb-24 sm:px-8">
          <p className="t-caption m-0">{t.sample}</p>
          <Foundations locale={locale} />
          <Buttons t={t} />
          <InputsSection locale={locale} />
          <SelectionSection locale={locale} />
          <TabsSection locale={locale} />
          <BadgesSection locale={locale} />
          <FeedbackSection locale={locale} />
          <ToastsSection locale={locale} />
          <DialogsSection locale={locale} />
          <EmptySection locale={locale} />
          <FloatSection locale={locale} />
          <AccordionSection locale={locale} />
          <NavigationSection locale={locale} />
          <OverlaysSection locale={locale} />
          <StatesSection locale={locale} />
          <DataSection locale={locale} />
        </main>
      </Toaster>
    </DsRoot>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return <span className="t-caption block">{children}</span>;
}

/** Approved buttons: four variants × six states, three sizes, icon buttons. */
function Buttons({ t }: { t: BoardCopy }) {
  const p = t.parts;
  const s = p.states;
  const states: { key: string; label: string; force?: "hover" | "pressed" | "focus"; disabled?: boolean; loading?: boolean }[] = [
    { key: "d", label: s.default },
    { key: "h", label: s.hover, force: "hover" },
    { key: "p", label: s.pressed, force: "pressed" },
    { key: "f", label: s.focus, force: "focus" },
    { key: "x", label: s.disabled, disabled: true },
    { key: "l", label: s.loading, loading: true },
  ];
  const variants = [
    { v: "primary" as const, name: p.variants.primary, label: p.b.primary },
    { v: "secondary" as const, name: p.variants.secondary, label: p.b.secondary },
    { v: "outline" as const, name: p.variants.outline, label: p.b.outline },
    { v: "text" as const, name: p.variants.text, label: p.b.viewAll, trailing: <Forward /> },
  ];
  return (
    <Section id="buttons" title={p.buttons}>
      <div className="flex flex-col gap-7">
        {variants.map((v) => (
          <div key={v.v} className="grid gap-3 md:grid-cols-[110px_minmax(0,1fr)] md:items-start">
            <span className="t-overline pt-2.5">{v.name}</span>
            <div className="flex flex-wrap gap-x-4 gap-y-4">
              {states.map((st) => (
                <div key={st.key} className="flex min-w-[120px] flex-col items-start gap-2">
                  <Button variant={v.v} force={st.force} disabled={st.disabled} loading={st.loading} trailing={v.trailing}>
                    {v.label}
                  </Button>
                  <Caption>{st.label}</Caption>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="grid gap-3 border-t border-[var(--divider)] pt-7 md:grid-cols-[110px_minmax(0,1fr)] md:items-center">
          <span className="t-overline">{p.sizes}</span>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">{p.b.primary}</Button>
            <Button>{p.b.primary}</Button>
            <Button size="lg">{p.b.pay}</Button>
            <Button variant="secondary" icon={<Plus aria-hidden="true" />}>
              {p.b.fav}
            </Button>
            <span className="mx-1 h-8 w-px bg-[var(--divider)]" aria-hidden="true" />
            <IconButton label={p.b.search} variant="outline">
              <Search aria-hidden="true" />
            </IconButton>
            <IconButton label={p.b.share} variant="secondary">
              <Share2 aria-hidden="true" />
            </IconButton>
            <IconButton label={p.b.fav}>
              <Heart aria-hidden="true" />
            </IconButton>
            <IconButton label={p.b.more} size="sm">
              <MoreHorizontal aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </div>
    </Section>
  );
}
