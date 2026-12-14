"use client";

import { AlertTriangle, ArrowLeft, ArrowRight, Bell, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronRight, Clock, Copy, CreditCard, Crown, Download, ExternalLink, Eye, EyeOff, Filter, Flame, Gamepad2, Gift, Globe, Headset, Heart, HelpCircle, Info, KeyRound, LayoutGrid, List as ListIcon, Lock, LogOut, Mail, Menu, MessageCircle, Minus, Monitor, Package, Pencil, Percent, Phone, Plus, Receipt, RefreshCw, RotateCcw, Search, Share2, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal, Smartphone, Sparkles, Star, Tag, Trash2, Trophy, User, UserRound, Wallet, X, XCircle, Zap, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "@/components/ds/badge";
import { Button } from "@/components/ds/button";
import { Avatar, AvatarGroup, Countdown, CopyValue, Count, Divider, IconBox, KeyValue, List, NotifyButton, Price, PresenceLabel, RangeSlider, SectionHeading, Table, Timeline, type Column } from "@/components/ds/display";
import { Ltr } from "@/components/ds/root";
import { Block, grid2, grid3, Section, Tagged } from "./kit-ui";

/** Mock portrait for the image avatar (inline, no network request). */
const PORTRAIT = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2E6FD6"/><stop offset="1" stop-color="#0B1F3D"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="32" r="14" fill="#B6E63E"/><path d="M14 80c2-16 13-24 26-24s24 8 26 24z" fill="#B6E63E"/></svg>')}`;

const GALLERY: [string, LucideIcon][] = Object.entries({ Search, ShoppingCart, ShoppingBag, Heart, User, UserRound, Bell, Menu, X, Check, Plus, Minus, ChevronDown, ChevronRight, ArrowLeft, ArrowRight, ExternalLink, Copy, Share2, Download, Trash2, Pencil, Eye, EyeOff, Lock, ShieldCheck, KeyRound, Mail, Phone, MessageCircle, Headset, HelpCircle, Info, AlertTriangle, CheckCircle2, XCircle, Clock, CalendarDays, Gamepad2, Gift, Zap, Tag, Percent, Star, Flame, Sparkles, CreditCard, Wallet, Smartphone, Monitor, Globe, Filter, SlidersHorizontal, LayoutGrid, List: ListIcon, RotateCcw, RefreshCw, LogOut, Package, Receipt, Trophy, Crown });

const T = {
  ar: {
    title: "عرض البيانات",
    avatars: "الصور الرمزية والحالة",
    av: { image: "صورة", initials: "أحرف", fallback: "بدون صورة", group: "مجموعة", status: "الحالة", more: (n: number) => `و${n} آخرون`, online: "متصل", away: "بعيد", offline: "غير متصل" },
    people: ["مريم أحمد", "عمر خالد", "يوسف سامي", "نور حسن", "سلمى علي"],
    iconBoxes: "حاويات الأيقونات",
    headings: "العناوين والفواصل",
    kicker: "الأكثر طلبًا",
    headTitle: "بطاقات الهدايا",
    headSub: "أكواد رقمية تصلك فورًا",
    viewAll: "عرض الكل",
    or: "أو",
    lists: "القوائم وصفوف القيم",
    list: [
      { t: "طلب GA-20418", d: "بطاقة PlayStation 50$", s: "processing" as const, l: "قيد التنفيذ" },
      { t: "طلب GA-20377", d: "660 UC لببجي موبايل", s: "completed" as const, l: "مكتمل" },
      { t: "طلب GA-20341", d: "اشتراك Game Pass لشهر", s: "refunded" as const, l: "مُسترد" },
    ],
    listLabel: "آخر الطلبات",
    kv: { order: "رقم الطلب", date: "التاريخ", dateV: "13 ديسمبر 2026", method: "طريقة الدفع", methodV: "بطاقة تنتهي بـ 4242", sub: "المجموع الفرعي", fee: "رسوم الخدمة", total: "الإجمالي" },
    table: "الجداول",
    tableNote: "على الشاشات الصغيرة يتحول الجدول إلى بطاقات، أو يُمرَّر أفقيًا داخل إطاره.",
    caption: "سجل الطلبات",
    cols: { order: "الطلب", product: "المنتج", date: "التاريخ", status: "الحالة", total: "الإجمالي" },
    rows: [
      { id: "GA-20418", product: "بطاقة PlayStation 50$", date: "13 ديسمبر", s: "processing" as const, l: "قيد التنفيذ", total: 2450 },
      { id: "GA-20377", product: "660 UC ببجي موبايل", date: "9 ديسمبر", s: "completed" as const, l: "مكتمل", total: 449 },
      { id: "GA-20341", product: "Game Pass لشهر", date: "2 ديسمبر", s: "refunded" as const, l: "مُسترد", total: 349 },
      { id: "GA-20290", product: "محفظة Steam 20$", date: "28 نوفمبر", s: "failed" as const, l: "فشل الدفع", total: 999 },
    ],
    scrollTable: "يُمرَّر أفقيًا",
    stackTable: "يتحول لبطاقات على الموبايل",
    values: "القيم والأسعار",
    copy: { title: "قيمة قابلة للنسخ", code: "كود البطاقة", copy: "نسخ", copied: "تم النسخ", failed: "تعذّر النسخ تلقائيًا. حدّدنا القيمة، انسخها يدويًا.", order: "رقم الطلب" },
    price: { title: "السعر", was: "السعر قبل الخصم", now: "السعر الحالي", free: "مجانًا", off: "−13%" },
    countdown: { title: "العد التنازلي", label: "ينتهي العرض خلال", units: { h: "ساعة", m: "دقيقة", s: "ثانية" }, ended: "انتهى العرض" },
    notify: { title: "مؤشر الإشعارات", label: "الإشعارات", messages: "الرسائل", fresh: "رسائل جديدة", unread: (n: number) => `${n} غير مقروءة` },
    slider: "شريط النطاق",
    sliderLabel: "نطاق السعر",
    sliderThumbs: ["أقل سعر", "أعلى سعر"] as [string, string],
    timeline: "الخط الزمني",
    tl: [
      { title: "تم استلام الطلب", time: "12:40" },
      { title: "تم تأكيد الدفع", time: "12:41" },
      { title: "جارٍ تنفيذ الشحن", time: "12:42" },
      { title: "تم تسليم الكود" },
    ],
    tlLabel: "مراحل الطلب",
    gallery: "مكتبة الأيقونات",
    galleryNote: "Lucide، سماكة 1.75، حجم 24. الأسماء كما تُستورد في الكود.",
  },
  en: {
    title: "Data display",
    avatars: "Avatars and presence",
    av: { image: "Image", initials: "Initials", fallback: "Fallback", group: "Group", status: "Status", more: (n: number) => `and ${n} more`, online: "Online", away: "Away", offline: "Offline" },
    people: ["Mariam Ahmed", "Omar Khaled", "Youssef Samy", "Nour Hassan", "Salma Ali"],
    iconBoxes: "Icon containers",
    headings: "Headings and dividers",
    kicker: "Most popular",
    headTitle: "Gift cards",
    headSub: "Digital codes delivered instantly",
    viewAll: "View all",
    or: "or",
    lists: "Lists and key-value rows",
    list: [
      { t: "Order GA-20418", d: "PlayStation card $50", s: "processing" as const, l: "Processing" },
      { t: "Order GA-20377", d: "660 UC for PUBG Mobile", s: "completed" as const, l: "Completed" },
      { t: "Order GA-20341", d: "Game Pass, 1 month", s: "refunded" as const, l: "Refunded" },
    ],
    listLabel: "Recent orders",
    kv: { order: "Order number", date: "Date", dateV: "13 December 2026", method: "Payment method", methodV: "Card ending 4242", sub: "Subtotal", fee: "Service fee", total: "Total" },
    table: "Tables",
    tableNote: "On small screens a table becomes cards, or scrolls sideways inside its frame.",
    caption: "Order history",
    cols: { order: "Order", product: "Product", date: "Date", status: "Status", total: "Total" },
    rows: [
      { id: "GA-20418", product: "PlayStation card $50", date: "13 Dec", s: "processing" as const, l: "Processing", total: 2450 },
      { id: "GA-20377", product: "660 UC PUBG Mobile", date: "9 Dec", s: "completed" as const, l: "Completed", total: 449 },
      { id: "GA-20341", product: "Game Pass, 1 month", date: "2 Dec", s: "refunded" as const, l: "Refunded", total: 349 },
      { id: "GA-20290", product: "Steam Wallet $20", date: "28 Nov", s: "failed" as const, l: "Payment failed", total: 999 },
    ],
    scrollTable: "Scrolls sideways",
    stackTable: "Becomes cards on phones",
    values: "Values and prices",
    copy: { title: "Copyable value", code: "Card code", copy: "Copy", copied: "Copied", failed: "Couldn’t copy automatically. The value is selected; copy it manually.", order: "Order number" },
    price: { title: "Price", was: "Previous price", now: "Current price", free: "Free", off: "−13%" },
    countdown: { title: "Countdown", label: "Offer ends in", units: { h: "h", m: "m", s: "s" }, ended: "Offer ended" },
    notify: { title: "Notification indicator", label: "Notifications", messages: "Messages", fresh: "new messages", unread: (n: number) => `${n} unread` },
    slider: "Range slider",
    sliderLabel: "Price range",
    sliderThumbs: ["Minimum price", "Maximum price"] as [string, string],
    timeline: "Timeline",
    tl: [
      { title: "Order received", time: "12:40" },
      { title: "Payment confirmed", time: "12:41" },
      { title: "Top-up in progress", time: "12:42" },
      { title: "Code delivered" },
    ],
    tlLabel: "Order progress",
    gallery: "Icon gallery",
    galleryNote: "Lucide, 1.75 stroke, 24px. Names as imported in code.",
  },
};

type Copy = typeof T.ar;
type Row = Copy["rows"][number];

export function DataSection({ locale }: { locale: string }) {
  const c = (locale === "en" ? T.en : T.ar) as Copy;
  const nf = new Intl.NumberFormat(locale === "en" ? "en-EG" : "ar-EG-u-nu-latn");
  // Fixed once per mount so the countdown keeps running instead of restarting.
  const [endsAt] = useState(() => Date.now() + (2 * 3600 + 14 * 60 + 9) * 1000);
  const money = (n: number) => <Price locale={locale} amount={n} size="sm" wasLabel={c.price.was} nowLabel={c.price.now} />;
  const columns: Column<Row>[] = [
    { key: "order", header: c.cols.order, cell: (r) => <Ltr>{r.id}</Ltr> },
    { key: "product", header: c.cols.product, cell: (r) => r.product },
    { key: "date", header: c.cols.date, cell: (r) => r.date },
    { key: "status", header: c.cols.status, cell: (r) => <StatusBadge status={r.s} size="sm">{r.l}</StatusBadge> },
    { key: "total", header: c.cols.total, cell: (r) => money(r.total), numeric: true },
  ];
  return (
    <Section id="data" title={c.title}>
      <Block title={c.avatars}>
        <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
          <Tagged name={c.av.image}>
            <div className="flex items-end gap-3">
              <Avatar name={c.people[0]} src={PORTRAIT} size="lg" />
              <Avatar name={c.people[0]} src={PORTRAIT} />
            </div>
          </Tagged>
          <Tagged name={c.av.initials}>
            <div className="flex items-end gap-3">
              <Avatar name={c.people[1]} size="xl" />
              <Avatar name={c.people[2]} size="lg" tone="lime" />
              <Avatar name={c.people[3]} tone="teal" />
              <Avatar name={c.people[4]} size="sm" />
              <Avatar name={c.people[0]} size="xs" />
            </div>
          </Tagged>
          <Tagged name={c.av.fallback}>
            <Avatar name={c.people[2]} initials="" size="lg" />
          </Tagged>
          <Tagged name={c.av.status}>
            <div className="flex items-end gap-3">
              <Avatar name={c.people[1]} size="lg" status="online" statusLabel={c.av.online} />
              <Avatar name={c.people[3]} size="lg" tone="teal" status="away" statusLabel={c.av.away} />
              <Avatar name={c.people[4]} size="lg" status="offline" statusLabel={c.av.offline} />
            </div>
          </Tagged>
          <Tagged name={c.av.group}>
            <AvatarGroup people={c.people.map((n, i) => ({ name: n, tone: i === 1 ? "lime" : i === 3 ? "teal" : undefined }))} max={3} moreLabel={c.av.more} />
          </Tagged>
          <div className="flex flex-col gap-2">
            <PresenceLabel status="online">{c.av.online}</PresenceLabel>
            <PresenceLabel status="away">{c.av.away}</PresenceLabel>
            <PresenceLabel status="offline">{c.av.offline}</PresenceLabel>
          </div>
        </div>
      </Block>

      <Block title={c.iconBoxes}>
        <div className="flex flex-wrap items-end gap-4">
          <IconBox tone="royal" size="sm"><ShieldCheck /></IconBox>
          <IconBox tone="royal"><ShieldCheck /></IconBox>
          <IconBox tone="lime" size="lg"><Zap /></IconBox>
          <IconBox tone="teal" size="xl"><Gift /></IconBox>
          <IconBox tone="navy"><Gamepad2 /></IconBox>
          <IconBox tone="neutral"><CreditCard /></IconBox>
          <IconBox tone="warning"><Bell /></IconBox>
          <IconBox tone="error"><AlertTriangle /></IconBox>
          <IconBox tone="royal" round><Mail /></IconBox>
          <IconBox tone="lime" round size="lg"><CheckCircle2 /></IconBox>
        </div>
      </Block>

      <Block title={c.headings}>
        <div className="flex flex-col gap-6">
          <SectionHeading kicker={c.kicker} title={c.headTitle} subtitle={c.headSub} action={<Button variant="text" size="sm">{c.viewAll}</Button>} level={3} />
          <Divider />
          <Divider label={c.or} />
          <div className="flex h-8 items-center gap-4 text-[14px]">
            <span>{c.cols.date}</span>
            <Divider vertical />
            <span>{c.cols.status}</span>
            <Divider vertical />
            <span>{c.cols.total}</span>
          </div>
        </div>
      </Block>

      <Block title={c.lists}>
        <div className={grid2}>
          <div className="ds-surface p-2">
            <List
              label={c.listLabel}
              items={c.list.map((o, i) => ({
                id: o.t,
                title: o.t,
                description: o.d,
                leading: <IconBox tone={i === 1 ? "teal" : "royal"} size="sm">{i === 1 ? <CheckCircle2 /> : <Gamepad2 />}</IconBox>,
                trailing: <StatusBadge status={o.s} size="sm">{o.l}</StatusBadge>,
                href: "#order",
              }))}
            />
          </div>
          <KeyValue
            rows={[
              { key: c.kv.order, value: <Ltr>GA-20418</Ltr> },
              { key: c.kv.date, value: c.kv.dateV },
              { key: c.kv.method, value: c.kv.methodV },
              { key: c.kv.sub, value: money(2400) },
              { key: c.kv.fee, value: money(50) },
              { key: c.kv.total, value: money(2450), total: true },
            ]}
          />
        </div>
      </Block>

      <Block title={c.table}>
        <p className="t-body-sm m-0 mb-4">{c.tableNote}</p>
        <div className="flex flex-col gap-7">
          <Tagged name={c.stackTable}>
            <Table caption={c.caption} columns={columns} rows={c.rows} rowKey={(r) => r.id} stack cardTitle={(r) => <Ltr>{r.id}</Ltr>} />
          </Tagged>
          <Tagged name={c.scrollTable}>
            <Table caption={c.caption} columns={columns} rows={c.rows.slice(0, 2)} rowKey={(r) => r.id} />
          </Tagged>
        </div>
      </Block>

      <Block title={c.values}>
        <div className={grid3}>
          <Tagged name={c.copy.title}>
            <div className="flex flex-col gap-3">
              <span className="kit-label m-0">{c.copy.code}</span>
              <CopyValue value="X7KQ-9MPL-44RT-ZB2C" copyLabel={c.copy.copy} copiedLabel={c.copy.copied} failedLabel={c.copy.failed} />
              <span className="kit-label m-0">{c.copy.order}</span>
              <CopyValue value="GA-20418" copyLabel={c.copy.copy} copiedLabel={c.copy.copied} failedLabel={c.copy.failed} />
            </div>
          </Tagged>
          <Tagged name={c.price.title}>
            <div className="flex flex-col items-start gap-3">
              <Price locale={locale} amount={2599} was={2999} size="lg" wasLabel={c.price.was} nowLabel={c.price.now} badge={<span className="ds-badge" data-tone="error" data-variant="solid" data-size="sm"><bdi dir="ltr">{c.price.off}</bdi></span>} />
              <Price locale={locale} amount={449} wasLabel={c.price.was} nowLabel={c.price.now} />
              <Price locale={locale} amount={0} size="sm" wasLabel={c.price.was} nowLabel={c.price.now} free={c.price.free} />
              <span className="kit-code">{nf.format(1234567.5)}</span>
            </div>
          </Tagged>
          <div className="flex flex-col gap-6">
            <Tagged name={c.countdown.title}>
              <div className="flex flex-col items-start gap-3">
                <Countdown endsAt={endsAt} label={c.countdown.label} units={c.countdown.units} endedLabel={c.countdown.ended} />
                <Countdown endsAt={endsAt} label={c.countdown.label} units={c.countdown.units} endedLabel={c.countdown.ended} compact />
              </div>
            </Tagged>
            <Tagged name={c.notify.title}>
              <div className="flex items-center gap-3">
                <NotifyButton label={c.notify.label} icon={<Bell aria-hidden="true" />} count={3} unreadLabel={c.notify.unread} />
                <NotifyButton label={c.notify.messages} icon={<MessageCircle aria-hidden="true" />} dot newLabel={c.notify.fresh} unreadLabel={c.notify.unread} />
                <NotifyButton label={c.notify.label} icon={<Bell aria-hidden="true" />} count={140} unreadLabel={c.notify.unread} />
                <Count value={7} tone="royal" />
              </div>
            </Tagged>
          </div>
        </div>
      </Block>

      <Block title={`${c.slider} · ${c.timeline}`}>
        <div className={grid2}>
          <div className="flex flex-col gap-8">
            <RangeSlider label={c.sliderLabel} min={0} max={5000} step={50} defaultValue={[300, 2500]} format={(n) => `${nf.format(n)} ${locale === "en" ? "EGP" : "ج.م"}`} thumbLabels={c.sliderThumbs} />
            <RangeSlider label={c.sliderLabel} min={0} max={5000} step={50} defaultValue={[1000, 4000]} format={(n) => `${nf.format(n)} ${locale === "en" ? "EGP" : "ج.م"}`} thumbLabels={c.sliderThumbs} disabled />
          </div>
          <Timeline label={c.tlLabel} items={c.tl.map((s, i) => ({ ...s, state: i < 2 ? "done" : i === 2 ? "current" : "todo" }))} />
        </div>
      </Block>

      <Block title={c.gallery}>
        <p className="t-body-sm m-0 mb-4">{c.galleryNote}</p>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2 p-0">
          {GALLERY.map(([name, I]) => {
            return (
              <li key={name} className="flex flex-col items-center gap-2 rounded-[12px] bg-[var(--bg-inset)] px-2 py-3 text-center">
                <I className="size-6" strokeWidth={1.75} aria-hidden="true" />
                <span className="kit-code break-all" dir="ltr">{name}</span>
              </li>
            );
          })}
        </ul>
      </Block>
    </Section>
  );
}
