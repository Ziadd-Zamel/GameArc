"use client";

import { ArrowRight, BadgeCheck, CheckCircle2, Clock, Headset, Heart, Info, MoreHorizontal, Search, Share2, TriangleAlert, XCircle, Zap } from "lucide-react";
import Image from "next/image";
import { Direction } from "radix-ui";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { getCopy, type Copy } from "./copy";
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  DialogPanel,
  Divider,
  Forward,
  IconButton,
  KitProvider,
  PasswordField,
  RadioGroup,
  SearchField,
  SectionHeading,
  Segmented,
  Select,
  Surface,
  Switch,
  Tabs,
  TextField,
  Tooltip,
  TooltipSample,
  useKit,
  type KitId,
} from "./kit";

type View = KitId | "compare";
const KITS: KitId[] = ["a", "b", "c"];

export function Review({ locale }: { locale: string }) {
  const t = getCopy(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";
  const [view, setView] = useState<View>("a");

  useEffect(() => {
    // The address keeps the chosen view, so a shared link opens the same direction
    const sync = () => {
      const fromHash = window.location.hash.slice(1);
      if (["a", "b", "c", "compare"].includes(fromHash)) setView(fromHash as View);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const choose = (v: View) => {
    setView(v);
    history.replaceState(null, "", `#${v}`);
    window.scrollTo({ top: 0 });
  };

  return (
    <Direction.Provider dir={dir}>
      <div dir={dir} lang={locale} className="ga-review min-h-screen bg-[#f3f5f8]">
        <header className="sticky top-0 z-40 border-b border-[#e3e8ef] bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-3 px-4 sm:px-6">
            <Image src="/brand/wordmark.png" alt="GameArc" width={124} height={14} priority />
            <span className="hidden h-5 w-px bg-[#e3e8ef] sm:block" />
            <span className="hidden text-[14px] font-semibold text-[#0b1f3d] sm:block">{t.chrome.title}</span>
            <nav aria-label="Language" className="ms-auto flex items-center rounded-lg bg-[#eef1f5] p-0.5 text-[13px] font-semibold">
              <Link href="/design-review" locale="ar" aria-current={locale === "ar" ? "page" : undefined} className={cn("rounded-md px-3 py-1.5", locale === "ar" ? "bg-white text-[#0b1f3d] shadow-sm" : "text-[#5a6980]")}>
                العربية
              </Link>
              <Link href="/design-review" locale="en" aria-current={locale === "en" ? "page" : undefined} className={cn("rounded-md px-3 py-1.5", locale === "en" ? "bg-white text-[#0b1f3d] shadow-sm" : "text-[#5a6980]")}>
                English
              </Link>
            </nav>
          </div>
        </header>

        <div className="mx-auto max-w-[1240px] px-4 pt-6 pb-24 sm:px-6">
          <p className="mb-4 text-[13px] text-[#5a6980]">{t.chrome.note}</p>
          <nav aria-label={t.chrome.title} className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {KITS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={view === k}
                onClick={() => choose(k)}
                className={cn(
                  "rounded-xl border bg-white p-4 text-start transition-colors",
                  view === k ? "border-[#0b1f3d] shadow-[inset_0_0_0_1px_#0b1f3d]" : "border-[#e3e8ef] hover:border-[#8592a6]",
                )}
              >
                <span className="flex items-baseline gap-2">
                  <span className="font-mono text-[13px] font-bold text-[#0b1f3d]">{k.toUpperCase()}</span>
                  <span className="text-[16px] font-bold text-[#0b1f3d]">{t.directions[k].name}</span>
                </span>
                <span className="mt-0.5 block text-[13px] text-[#5a6980]">{t.directions[k].tagline}</span>
              </button>
            ))}
            <button
              type="button"
              aria-pressed={view === "compare"}
              onClick={() => choose("compare")}
              className={cn(
                "rounded-xl border bg-white p-4 text-start transition-colors",
                view === "compare" ? "border-[#0b1f3d] shadow-[inset_0_0_0_1px_#0b1f3d]" : "border-[#e3e8ef] hover:border-[#8592a6]",
              )}
            >
              <span className="block text-[16px] font-bold text-[#0b1f3d]">{t.chrome.compare}</span>
              <span className="mt-0.5 block text-[13px] text-[#5a6980]">{t.chrome.compareDesc}</span>
            </button>
          </nav>

          {view === "compare" ? <Compare t={t} locale={locale} /> : <DirectionView key={view} k={view} t={t} locale={locale} />}
        </div>
      </div>
    </Direction.Provider>
  );
}

/* ---------- Page chrome (neutral, not part of any direction) ---------- */

function Block({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-20 pt-12">
      <h2 className="mb-4 flex items-center gap-3 text-[13px] font-bold text-[#5a6980]">
        {title}
        <span className="h-px flex-1 bg-[#dfe4ea]" />
      </h2>
      {children}
    </section>
  );
}

function Stage({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <figure className={cn("rounded-2xl border border-[#e3e8ef] bg-white", className)}>
      {label ? <figcaption className="border-b border-[#eef1f5] px-5 py-2.5 text-[12.5px] font-semibold text-[#5a6980]">{label}</figcaption> : null}
      <div className="p-5 sm:p-7">{children}</div>
    </figure>
  );
}

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-[12px] font-medium text-[#64738a]">{label}</span>
      {children}
    </div>
  );
}

/* ---------- One direction ---------- */

function DirectionView({ k, t, locale }: { k: KitId; t: Copy; locale: string }) {
  const d = t.directions[k];
  return (
    <KitProvider value={k}>
      <div className={`kit-${k}`} lang={locale}>
        <section className="pt-10">
          <p className="font-mono text-[13px] font-bold text-[#5a6980]">{k.toUpperCase()}</p>
          <h1 className="mt-1 text-[30px] leading-tight font-bold text-[#0b1f3d]" style={{ fontFamily: "var(--disp)" }}>
            {d.name} <span className="text-[#5a6980]">· {d.tagline}</span>
          </h1>
          <p className="mt-3 max-w-3xl text-[16px] leading-[1.8] text-[#33445f]">{d.summary}</p>
          <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-[#e3e8ef] bg-[#e3e8ef] sm:grid-cols-2 lg:grid-cols-5">
            {(Object.keys(d.principles) as (keyof typeof d.principles)[]).map((p) => (
              <div key={p} className="bg-white p-4">
                <dt className="text-[12.5px] font-bold text-[#0b1f3d]">{t.chrome.principleKeys[p]}</dt>
                <dd className="mt-1 text-[13.5px] leading-[1.7] text-[#33445f]">{d.principles[p]}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Block title={t.chrome.sections.compositions}>
          <Compositions t={t} />
        </Block>

        <Block title={t.chrome.sections.buttons}>
          <ButtonMatrix t={t} />
        </Block>

        <Block title={t.chrome.sections.fields}>
          <Fields t={t} />
        </Block>

        <Block title={t.chrome.sections.selection}>
          <Selection t={t} />
        </Block>

        <Block title={t.chrome.sections.navigation}>
          <Stage>
            <div className="flex flex-col gap-8">
              <Tabs label={t.nav.tabsLabel} items={t.nav.tabs} defaultValue="all" />
              <div className="flex flex-wrap items-center gap-6">
                <Segmented label={t.nav.segLabel} items={t.nav.seg} />
                <Segmented label={t.settings.language} items={t.settings.langs} />
              </div>
            </div>
          </Stage>
        </Block>

        <Block title={t.chrome.sections.display}>
          <Display t={t} />
        </Block>

        <Block title={t.chrome.sections.overlays}>
          <Overlays t={t} />
        </Block>
      </div>
    </KitProvider>
  );
}

const VARIANTS = ["primary", "secondary", "outline", "text", "danger"] as const;
const STATES = ["default", "hover", "active", "focus", "disabled", "loading"] as const;

function ButtonMatrix({ t }: { t: Copy }) {
  const label = (v: (typeof VARIANTS)[number]) => t.buttons[v];
  return (
    <div className="flex flex-col gap-4">
      <Stage>
        <div className="-mx-2 overflow-x-auto px-2">
          <table className="w-full min-w-[880px] border-separate border-spacing-y-3">
            <thead>
              <tr>
                <th className="w-28" />
                {STATES.map((s) => (
                  <th key={s} className="pb-1 text-start text-[12px] font-medium text-[#64738a]">
                    {t.chrome.states[s]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {VARIANTS.map((v) => (
                <tr key={v}>
                  <th className="text-start text-[12.5px] font-semibold text-[#33445f]">{t.chrome.variants[v]}</th>
                  {STATES.map((s) => (
                    <td key={s} className="pe-4">
                      <Button
                        variant={v}
                        force={s === "hover" || s === "active" || s === "focus" ? s : undefined}
                        disabled={s === "disabled"}
                        loading={s === "loading"}
                        accentTrailing={v === "primary" || v === "text" ? <Forward /> : undefined}
                      >
                        {label(v)}
                      </Button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Stage>
      <div className="grid gap-4 lg:grid-cols-2">
        <Stage label={t.chrome.sections.sizes}>
          <div className="flex flex-wrap items-end gap-4">
            <Button size="sm" accentTrailing={<Forward />}>
              {t.buttons.primary}
            </Button>
            <Button accentTrailing={<Forward />}>{t.buttons.primary}</Button>
            <Button size="lg" accentTrailing={<Forward />}>
              {t.buttons.primary}
            </Button>
          </div>
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <Button size="sm" variant="secondary">
              {t.buttons.secondary}
            </Button>
            <Button variant="secondary">{t.buttons.secondary}</Button>
            <Button size="lg" variant="secondary">
              {t.buttons.secondary}
            </Button>
          </div>
          <div className="mt-5">
            <Button size="lg" block accentTrailing={<Forward />}>
              <bdi>{t.buttons.pay}</bdi>
            </Button>
          </div>
        </Stage>
        <Stage label={t.chrome.sections.iconButtons}>
          <div className="flex flex-col gap-5">
            {(["ghost", "secondary", "outline"] as const).map((v) => (
              <div key={v} className="flex flex-wrap items-center gap-3">
                <IconButton label={t.icons.search} variant={v}>
                  <Search />
                </IconButton>
                <IconButton label={t.icons.favourite} variant={v} force="hover">
                  <Heart />
                </IconButton>
                <IconButton label={t.icons.share} variant={v} force="focus">
                  <Share2 />
                </IconButton>
                <IconButton label={t.icons.more} variant={v} disabled>
                  <MoreHorizontal />
                </IconButton>
                <span className="text-[12px] text-[#64738a]">
                  {t.chrome.states.default} · {t.chrome.states.hover} · {t.chrome.states.focus} · {t.chrome.states.disabled}
                </span>
              </div>
            ))}
          </div>
        </Stage>
      </div>
    </div>
  );
}

function Fields({ t }: { t: Copy }) {
  const f = t.fields;
  const S = t.chrome.states;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Stage>
        <div className="flex flex-col gap-6">
          <TextField label={f.name} placeholder={f.namePh} autoComplete="name" />
          <TextField label={`${f.email} · ${S.focus}`} placeholder={f.emailPh} ltr type="email" force="focus" hint={f.emailHint} />
          <TextField label={`${f.email} · ${S.error}`} defaultValue="ahmed@mail" ltr type="email" error={f.emailError} />
          <TextField label={`${f.disabled} · ${S.disabled}`} defaultValue="GA-20418" ltr disabled />
        </div>
      </Stage>
      <Stage>
        <div className="flex flex-col gap-6">
          <SearchField label={f.search} placeholder={f.search} clearLabel={t.icons.clear} />
          <SearchField label={f.search} placeholder={f.search} defaultValue={f.searchFilled} clearLabel={t.icons.clear} />
          <PasswordField label={f.password} defaultValue="arena2026" hint={f.passwordHint} labels={{ show: f.show, hide: f.hide }} />
          <TextField label={f.phone} optional={f.optional} prefix="+20" placeholder={f.phonePh} ltrControl inputMode="tel" autoComplete="tel-national" />
          <div className="grid gap-6 sm:grid-cols-2">
            <Select label={f.platform} placeholder={f.platformPh} options={f.platforms} />
            <Select label={f.platform} placeholder={f.platformPh} options={f.platforms} defaultValue="ps" />
            <Select label={`${f.platform} · ${S.error}`} placeholder={f.platformPh} options={f.platforms} error={f.platformError} />
            <Select label={`${f.platform} · ${S.disabled}`} placeholder={f.platformPh} options={f.platforms} defaultValue="xbox" disabled />
          </div>
        </div>
      </Stage>
    </div>
  );
}

function Selection({ t }: { t: Copy }) {
  const c = t.choices;
  const S = t.chrome.states;
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Stage>
        <div className="flex flex-col gap-4">
          <Checkbox label={c.remember} />
          <Checkbox label={c.terms} defaultChecked />
          <Checkbox label={`${c.offers} · ${S.hover}`} description={c.offersDesc} force="hover" />
          <Checkbox label={`${c.remember} · ${S.focus}`} defaultChecked force="focus" />
          <Checkbox label={`${c.remember} · ${S.disabled}`} disabled />
          <Checkbox label={`${c.terms} · ${S.disabled}`} disabled defaultChecked />
        </div>
      </Stage>
      <Stage>
        <p className="mb-3 text-[13px] font-semibold text-[#33445f]">{c.deliveryLabel}</p>
        <RadioGroup label={c.deliveryLabel} options={c.delivery} defaultValue="email" force={{ value: "sms", state: "hover" }} />
      </Stage>
      <Stage>
        <div className="flex flex-col gap-5">
          <Switch label={c.notifyOrders} description={c.notifyOrdersDesc} defaultChecked />
          <Switch label={c.notifyOffers} />
          <Switch label={`${c.twoStep} · ${S.focus}`} force="focus" defaultChecked />
          <Switch label={`${c.notifyOffers} · ${S.disabled}`} disabled />
          <Switch label={`${c.notifyOrders} · ${S.disabled}`} disabled defaultChecked />
        </div>
      </Stage>
    </div>
  );
}

function Display({ t }: { t: Copy }) {
  const b = t.badges;
  return (
    <div className="flex flex-col gap-4">
      <Stage>
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="neutral">{b.neutral}</Badge>
          <Badge tone="brand">{b.brand}</Badge>
          <Badge tone="success" dot>
            {b.success}
          </Badge>
          <Badge tone="warning" dot>
            {b.warning}
          </Badge>
          <Badge tone="danger" dot>
            {b.danger}
          </Badge>
          <Badge tone="info" dot>
            {b.info}
          </Badge>
        </div>
      </Stage>
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          icon={<Zap />}
          title={t.cards.delivery.title}
          description={t.cards.delivery.desc}
          footer={
            <>
              <Button variant="text" size="sm" accentTrailing={<Forward />}>
                {t.cards.delivery.action}
              </Button>
              <Badge tone="success" dot>
                24/7
              </Badge>
            </>
          }
        />
        <Card
          icon={<Headset />}
          title={t.cards.support.title}
          description={t.cards.support.desc}
          footer={
            <Button variant="outline" size="sm">
              {t.cards.support.action}
            </Button>
          }
        />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Alert tone="info" icon={<Info />} title={t.alerts.info.title} />
        <Alert tone="success" icon={<CheckCircle2 />} title={t.alerts.success.title}>
          {t.alerts.success.body}
        </Alert>
        <Alert tone="warning" icon={<Clock />} title={t.alerts.warning.title}>
          {t.alerts.warning.body}
        </Alert>
        <Alert
          tone="danger"
          icon={<XCircle />}
          title={t.alerts.danger.title}
          action={
            <Button variant="text" size="sm">
              {t.alerts.danger.action}
            </Button>
          }
        >
          {t.alerts.danger.body}
        </Alert>
      </div>
    </div>
  );
}

function DialogDesc({ t }: { t: Copy }) {
  return (
    <>
      {t.dialog.descBefore}{" "}
      <bdi dir="ltr" className="font-semibold text-[#0b1f3d]">
        {t.dialog.order}
      </bdi>{" "}
      {t.dialog.descAfter}
    </>
  );
}

function ConfirmDialogInline({ t }: { t: Copy }) {
  return (
    <DialogPanel
      title={t.dialog.title}
      description={<DialogDesc t={t} />}
      icon={<TriangleAlert />}
      closeLabel={t.icons.close}
      actions={
        <>
          <Button variant="secondary">{t.dialog.keep}</Button>
          <Button variant="danger">{t.dialog.confirm}</Button>
        </>
      }
    />
  );
}

function Overlays({ t }: { t: Copy }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <Stage label={t.chrome.staticTip}>
        <div className="flex flex-col items-start gap-10">
          <div className="pt-2">
            <TooltipSample>{t.tooltip}</TooltipSample>
          </div>
          <Cell label={t.chrome.liveTip}>
            <Tooltip content={t.tooltip}>
              <Button variant="outline" size="sm">
                {t.tooltipTrigger}
              </Button>
            </Tooltip>
          </Cell>
        </div>
      </Stage>
      <Stage label={t.chrome.inlineDialog} className="bg-[#eef1f5]!">
        <div className="flex flex-col items-center gap-6">
          <ConfirmDialogInline t={t} />
          <Dialog
            title={t.dialog.title}
            description={<DialogDesc t={t} />}
            icon={<TriangleAlert />}
            closeLabel={t.icons.close}
            trigger={<Button variant="outline">{t.chrome.liveDialog}</Button>}
            actions={(close) => (
              <>
                <Button variant="secondary" onClick={close} data-autofocus>
                  {t.dialog.keep}
                </Button>
                <Button variant="danger" onClick={close}>
                  {t.dialog.confirm}
                </Button>
              </>
            )}
          />
        </div>
      </Stage>
    </div>
  );
}

/* ---------- Compositions ---------- */

function SignUpForm({ t }: { t: Copy }) {
  const f = t.fields;
  return (
    <Surface>
      <div className="mb-6">
        <SectionHeading title={t.form.title} subtitle={t.form.sub} />
      </div>
      <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
        <TextField label={f.name} placeholder={f.namePh} autoComplete="name" />
        <TextField label={f.email} placeholder={f.emailPh} ltr type="email" autoComplete="email" hint={f.emailHint} />
        <TextField label={f.phone} optional={f.optional} prefix="+20" placeholder={f.phonePh} ltrControl inputMode="tel" autoComplete="tel-national" />
        <PasswordField label={f.password} hint={f.passwordHint} labels={{ show: f.show, hide: f.hide }} />
        <Select label={f.platform} placeholder={f.platformPh} options={f.platforms} />
        <Checkbox label={t.choices.terms} />
        <Button type="submit" size="lg" block accentTrailing={<Forward />}>
          {t.form.submit}
        </Button>
        <p className="flex flex-wrap items-center justify-center gap-x-2 text-[14px] text-[#5a6980]">
          {t.form.haveAccount}
          <Button variant="text" size="sm">
            {t.form.login}
          </Button>
        </p>
      </form>
    </Surface>
  );
}

function SettingsPanel({ t }: { t: Copy }) {
  const c = t.choices;
  return (
    <Surface>
      <SectionHeading title={t.settings.title} />
      <div className="mt-6 flex flex-col gap-5">
        <Switch label={c.notifyOrders} description={c.notifyOrdersDesc} defaultChecked />
        <Divider />
        <Switch label={c.notifyOffers} />
        <Divider />
        <Switch label={c.twoStep} description={c.twoStepDesc} />
        <Divider />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[15px] font-medium text-[#0b1f3d]">{t.settings.language}</span>
          <Segmented label={t.settings.language} items={t.settings.langs} />
        </div>
      </div>
      <div className="mt-8 flex justify-end gap-3">
        <Button variant="text">{t.settings.cancel}</Button>
        <Button>{t.settings.save}</Button>
      </div>
    </Surface>
  );
}

function FilterPanel({ t }: { t: Copy }) {
  const all = t.fields.platforms;
  const [picked, setPicked] = useState<string[]>(["ps", "pc"]);
  const toggle = (v: string, on: boolean) => setPicked((p) => (on ? [...p, v] : p.filter((x) => x !== v)));
  return (
    <Surface>
      <SectionHeading title={t.filter.title} />
      <div className="mt-6 flex flex-col gap-6">
        <SearchField label={t.fields.search} placeholder={t.fields.search} clearLabel={t.icons.clear} />
        <Segmented label={t.nav.segLabel} items={t.nav.seg} block />
        <div className="grid gap-6 sm:grid-cols-2">
          <fieldset>
            <legend className="mb-3 text-[14px] font-semibold text-[#0b1f3d]">{t.filter.platformLabel}</legend>
            <div className="flex flex-col gap-3">
              {all.map((p) => (
                <Checkbox key={p.value} label={p.label} checked={picked.includes(p.value)} onCheckedChange={(v) => toggle(p.value, v === true)} />
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-[14px] font-semibold text-[#0b1f3d]">{t.filter.sortLabel}</legend>
            <RadioGroup label={t.filter.sortLabel} options={t.filter.sort} defaultValue="popular" />
          </fieldset>
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-[#5a6980]">{t.filter.active}</p>
          <div className="flex min-h-7 flex-wrap gap-2">
            {picked.map((v) => (
              <Badge key={v} tone="neutral" onRemove={() => toggle(v, false)} removeLabel={t.filter.remove}>
                {all.find((p) => p.value === v)?.label}
              </Badge>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="text" onClick={() => setPicked([])}>
          {t.filter.clear}
        </Button>
        <Button>{t.filter.apply}</Button>
      </div>
    </Surface>
  );
}

function HeadingDemo({ t }: { t: Copy }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionHeading
        eyebrow={t.heading.eyebrow}
        title={t.heading.title}
        subtitle={t.heading.sub}
        count={t.heading.count}
        action={
          <Button variant="text" accentTrailing={<Forward />}>
            {t.heading.action}
          </Button>
        }
      />
      <Tabs label={t.nav.tabsLabel} items={t.nav.tabs} defaultValue="all" />
    </div>
  );
}

/** A real 390px-wide phone screen: track an order. */
function MobileScreen({ t, k }: { t: Copy; k: KitId }) {
  const m = t.mobile;
  const [mode, setMode] = useState("order");
  return (
    <div className="mx-auto w-full max-w-[390px] overflow-hidden rounded-[36px] border-[10px] border-[#0b1f3d] bg-[#f8fafc] shadow-[0_30px_60px_-30px_rgba(11,31,61,.5)]">
      <div className="flex h-14 items-center gap-2 border-b border-[#e3e8ef] bg-white px-2">
        <IconButton label={t.icons.back}>
          <ArrowRight className="ga-fwd" />
        </IconButton>
        <span className="font-semibold text-[#0b1f3d]" style={{ fontFamily: k === "c" ? "var(--cairo)" : "var(--disp)", fontSize: 17 }}>
          {m.title}
        </span>
      </div>
      <div className="flex flex-col gap-5 px-4 py-5">
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-[#5a6980]">{m.by}</span>
          <Segmented label={m.by} items={m.modes} value={mode} onValueChange={setMode} block />
        </div>
        {mode === "order" ? (
          <TextField label={m.order} placeholder="GA-20418" ltr hint={m.orderHint} />
        ) : (
          <TextField label={t.fields.email} placeholder={t.fields.emailPh} ltr type="email" />
        )}
        <Button size="lg" block accentTrailing={<Forward />}>
          {m.submit}
        </Button>
        <Alert tone="info" icon={<Info />} title={m.info} />
        <Card
          icon={<BadgeCheck />}
          title={m.cardTitle}
          description={m.cardDesc}
          footer={
            <>
              <Badge tone="info" dot>
                {t.badges.info}
              </Badge>
              <Button variant="text" size="sm" accentTrailing={<Forward />}>
                {m.details}
              </Button>
            </>
          }
        />
      </div>
    </div>
  );
}

function Compositions({ t }: { t: Copy }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-[#5a6980]">{t.chrome.form}</p>
          <SignUpForm t={t} />
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <p className="mb-2 text-[12.5px] font-semibold text-[#5a6980]">{t.chrome.settings}</p>
            <SettingsPanel t={t} />
          </div>
          <div>
            <p className="mb-2 text-[12.5px] font-semibold text-[#5a6980]">{t.chrome.confirm}</p>
            <div className="flex justify-center rounded-2xl bg-[#dfe4eb] p-6 sm:p-10">
              <ConfirmDialogInline t={t} />
            </div>
          </div>
        </div>
      </div>
      <div>
        <p className="mb-2 text-[12.5px] font-semibold text-[#5a6980]">{t.chrome.heading}</p>
        <Stage>
          <HeadingDemo t={t} />
        </Stage>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-[#5a6980]">{t.chrome.filter}</p>
          <FilterPanel t={t} />
        </div>
        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-[#5a6980]">{t.chrome.sections.mobile}</p>
          <KitAware>{(k) => <MobileScreen t={t} k={k} />}</KitAware>
        </div>
      </div>
    </div>
  );
}

function KitAware({ children }: { children: (k: KitId) => ReactNode }) {
  return <>{children(useKit())}</>;
}

/* ---------- Side by side ---------- */

function Compare({ t, locale }: { t: Copy; locale: string }) {
  const rows: { title: string; render: (k: KitId) => ReactNode }[] = [
    {
      title: t.chrome.sections.buttons,
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <Button accentTrailing={<Forward />}>{t.buttons.primary}</Button>
          <Button variant="secondary">{t.buttons.secondary}</Button>
          <Button variant="outline">{t.buttons.outline}</Button>
          <Button variant="text">{t.buttons.text}</Button>
        </div>
      ),
    },
    {
      title: t.chrome.sections.fields,
      render: () => (
        <div className="flex flex-col gap-5">
          <TextField label={t.fields.email} placeholder={t.fields.emailPh} ltr type="email" hint={t.fields.emailHint} />
          <TextField label={t.fields.email} defaultValue="ahmed@mail" ltr type="email" error={t.fields.emailError} />
          <Select label={t.fields.platform} placeholder={t.fields.platformPh} options={t.fields.platforms} defaultValue="ps" />
        </div>
      ),
    },
    {
      title: t.chrome.sections.selection,
      render: () => (
        <div className="flex flex-col gap-4">
          <Checkbox label={t.choices.terms} defaultChecked />
          <RadioGroup label={t.choices.deliveryLabel} options={t.choices.delivery.slice(0, 2)} defaultValue="email" />
          <Switch label={t.choices.notifyOrders} defaultChecked />
        </div>
      ),
    },
    {
      title: t.chrome.sections.navigation,
      render: () => (
        <div className="flex flex-col gap-5">
          <Tabs label={t.nav.tabsLabel} items={t.nav.tabs.slice(0, 3)} defaultValue="all" />
          <Segmented label={t.nav.segLabel} items={t.nav.seg} block />
        </div>
      ),
    },
    {
      title: t.chrome.sections.display,
      render: () => (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge tone="brand">{t.badges.brand}</Badge>
            <Badge tone="success" dot>
              {t.badges.success}
            </Badge>
            <Badge tone="warning" dot>
              {t.badges.warning}
            </Badge>
          </div>
          <Alert tone="danger" icon={<XCircle />} title={t.alerts.danger.title}>
            {t.alerts.danger.body}
          </Alert>
          <Card icon={<Zap />} title={t.cards.delivery.title} description={t.cards.delivery.desc} />
        </div>
      ),
    },
    { title: t.chrome.confirm, render: () => <ConfirmDialogInline t={t} /> },
    { title: t.chrome.sections.mobile, render: (k) => <MobileScreen t={t} k={k} /> },
  ];
  return (
    <div className="pt-8">
      <div className="sticky top-14 z-30 -mx-4 grid grid-cols-3 gap-4 border-b border-[#e3e8ef] bg-[#f3f5f8]/95 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6 max-lg:hidden">
        {KITS.map((k) => (
          <p key={k} className="text-[15px] font-bold text-[#0b1f3d]">
            <span className="font-mono text-[#5a6980]">{k.toUpperCase()}</span> {t.directions[k].name}
          </p>
        ))}
      </div>
      {rows.map((r) => (
        <Block key={r.title} title={r.title}>
          <div className="grid gap-4 lg:grid-cols-3">
            {KITS.map((k) => (
              <KitProvider key={k} value={k}>
                <div className={`kit-${k} min-w-0 rounded-2xl border border-[#e3e8ef] bg-white p-4 sm:p-5`} lang={locale}>
                  <p className="mb-4 text-[12.5px] font-bold text-[#5a6980] lg:hidden">
                    {k.toUpperCase()} · {t.directions[k].name}
                  </p>
                  {r.render(k)}
                </div>
              </KitProvider>
            ))}
          </div>
        </Block>
      ))}
    </div>
  );
}
