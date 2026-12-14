"use client";

import { LogOut, Wallet } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ds/button";
import { Checkbox } from "@/components/ds/choice";
import { Dialog, DialogSpecimen, type DialogProps } from "@/components/ds/dialog";
import { Price, Table } from "@/components/ds/display";
import { TextField } from "@/components/ds/field";
import { Illustration } from "@/components/ds/illustrations";
import { Ltr } from "@/components/ds/root";
import { useToast } from "@/components/ds/toast";
import { Block, grid2, Section, Tagged } from "./kit-ui";

/* Mock content only. No dialog here saves, deletes, charges or sends anything. */
const T = {
  ar: {
    section: "النوافذ الحوارية (Dialogs)",
    intro: "نافذة واحدة بأربعة تخطيطات وأربعة أحجام. تُستخدم عندما يجب أن يتوقف العميل ويقرر؛ للمعلومة العابرة استخدم إشعارًا أو تنبيهًا في الصفحة.",
    open: "افتح النافذة",
    close: "إغلاق",
    cancel: "إلغاء",
    layoutsTitle: "التخطيطات",
    outcomesTitle: "النتائج والحالات",
    contentTitle: "المحتوى الأطول",
    mobileTitle: "على الموبايل",
    rulesTitle: "قواعد الأزرار والتركيز",
    names: {
      compact: "تأكيد مضغوط · عنوان ووصف",
      start: "أيقونة بجانب العنوان",
      destructive: "إجراء نهائي: الآمن أولًا في التركيز",
      warning: "تحذير",
      success: "أيقونة في المنتصف · نجاح",
      error: "خطأ مع إجراءين",
      processing: "جارٍ المعالجة",
      form: "رأس ومحتوى وتذييل · نموذج",
      scroll: "محتوى يتمرّر · زر معطّل حتى الموافقة",
      wide: "عريضة",
      media: "مع رسم توضيحي",
      fullscreen: "ملء الشاشة على الموبايل",
      stacked: "الأزرار بعرض كامل تحت 480px",
    },
    logout: { title: "تسجيل الخروج؟", desc: "ستحتاج إلى تسجيل الدخول مرة أخرى لمتابعة طلباتك.", ok: "تسجيل الخروج" },
    wallet: { title: "استخدام رصيد المحفظة؟", desc: "سيُخصم 120 ج.م من رصيدك ويُدفع الباقي بالبطاقة. يمكنك إلغاء ذلك قبل تأكيد الدفع.", ok: "استخدام الرصيد" },
    remove: { title: "حذف حساب اللاعب المحفوظ؟", desc: "سيُحذف «Mariam_GA · ببجي موبايل» من حساباتك المحفوظة، ولن يُملأ تلقائيًا بعد الآن. طلباتك السابقة لن تتأثر.", ok: "حذف الحساب", keep: "الاحتفاظ به" },
    leave: { title: "مغادرة صفحة الدفع؟", desc: "لن تُحفظ بيانات البطاقة التي أدخلتها، وسيبقى طلبك في السلة.", stay: "متابعة الدفع", go: "المغادرة" },
    saved: { title: "تم حفظ حساب اللاعب", desc: "سنملأ المعرّف تلقائيًا عند شحن ببجي موبايل في المرات القادمة.", ok: "تم" },
    failed: { title: "تعذّر إتمام الدفع", desc: "رفض البنك العملية. راجع بيانات البطاقة أو اختر وسيلة دفع أخرى.", other: "وسيلة دفع أخرى", retry: "إعادة المحاولة" },
    processing: { title: "جارٍ تأكيد الدفع", desc: "قد يستغرق ذلك دقيقة. أبقِ هذه الصفحة مفتوحة.", doneTitle: "تم تأكيد الدفع", doneDesc: "طلبك GA-20418 قيد التنفيذ الآن، ويمكنك متابعته من صفحة الطلب.", view: "عرض الطلب" },
    form: { title: "تعديل حساب اللاعب", desc: "ببجي موبايل", id: "معرّف اللاعب (Player ID)", idHelp: "الأرقام فقط، كما تظهر في ملفك داخل اللعبة.", idErr: "اكتب الأرقام فقط.", nick: "اسم مختصر للحساب", nickHelp: "يظهر لك وحدك، مثل «حسابي الأساسي».", save: "حفظ التغييرات", saved: "تم حفظ التغييرات" },
    terms: {
      title: "شروط استخدام بطاقات الهدايا",
      desc: "نص توضيحي للمراجعة فقط.",
      agree: "قرأت الشروط وأوافق عليها",
      ok: "موافق",
      sections: [
        ["استخدام الكود", "يُستخدم الكود في المنصة الخاصة به فقط، وفق شروط الجهة المصدرة للبطاقة. تأكد من منطقة حسابك قبل الشراء."],
        ["المنطقة والعملة", "بعض البطاقات مخصصة لمنطقة معينة ولا تعمل في حسابات مناطق أخرى. تظهر المنطقة في صفحة كل منتج."],
        ["عرض الكود", "يظهر الكود في صفحة الطلب بعد تأكيد الدفع، ويمكنك نسخه أو إرساله إلى بريدك."],
        ["حماية الكود", "لا تشارك الكود مع أي شخص قبل استخدامه. لن يطلب منك فريقنا الكود أبدًا."],
        ["الاستفسارات", "لأي سؤال عن طلب معيّن، تواصل معنا ومعك رقم الطلب."],
      ],
    },
    wide: { title: "اختر فئة بطاقة Steam", desc: "تُضاف القيمة إلى محفظة Steam بعملة حسابك.", caption: "فئات بطاقة Steam", value: "الفئة", region: "المنطقة", price: "السعر", pick: "اختيار", choose: "متابعة بالفئة المحددة", any: "عالمية" },
    media: { title: "احفظ حساب اللاعب لمرة قادمة", desc: "أضف معرّفك مرة واحدة، ونملؤه لك تلقائيًا عند الشحن.", add: "إضافة حساب", later: "لاحقًا" },
    rules: [
      "الإجراء الأساسي في نهاية سطر الأزرار، والثانوي قبله. تحت 480px تصبح الأزرار بعرض كامل والأساسي في الأعلى.",
      "الإجراء النهائي (حذف) بالأحمر وليس بالليموني أبدًا، والتركيز الأول يذهب إلى الخيار الآمن.",
      "التأكيدات لا تُغلق بالضغط خارجها: يجب أن يختار العميل. Escape يعني «إلغاء».",
      "أثناء المعالجة لا يوجد زر إغلاق ولا يعمل Escape، حتى لا يُقطع الدفع.",
      "التركيز يبقى داخل النافذة، ويعود إلى الزر الذي فتحها عند الإغلاق. ما خلفها لا يُقرأ ولا يُضغط.",
    ],
  },
  en: {
    section: "Dialogs",
    intro: "One dialog with four layouts and four sizes. Use it when the customer has to stop and decide; for passing information use a toast or an inline alert.",
    open: "Open dialog",
    close: "Close",
    cancel: "Cancel",
    layoutsTitle: "Layouts",
    outcomesTitle: "Outcomes and states",
    contentTitle: "Longer content",
    mobileTitle: "On phones",
    rulesTitle: "Actions and focus rules",
    names: {
      compact: "Compact confirmation · heading and description",
      start: "Icon beside the heading",
      destructive: "Destructive: focus starts on the safe action",
      warning: "Warning",
      success: "Centered icon · success",
      error: "Error with two actions",
      processing: "Processing",
      form: "Header, body, footer · form",
      scroll: "Scrolling body · disabled until agreed",
      wide: "Wide",
      media: "With illustration",
      fullscreen: "Full screen on phones",
      stacked: "Full-width actions under 480px",
    },
    logout: { title: "Sign out?", desc: "You'll need to sign in again to follow your orders.", ok: "Sign out" },
    wallet: { title: "Use your wallet balance?", desc: "EGP 120 comes from your balance and the rest from your card. You can change this before you confirm payment.", ok: "Use balance" },
    remove: { title: "Delete this saved player account?", desc: "“Mariam_GA · PUBG Mobile” will be removed from your saved accounts and won't be filled in for you any more. Past orders aren't affected.", ok: "Delete account", keep: "Keep it" },
    leave: { title: "Leave the payment page?", desc: "The card details you entered won't be saved. Your order stays in the cart.", stay: "Continue payment", go: "Leave" },
    saved: { title: "Player account saved", desc: "We'll fill in this ID for you next time you top up PUBG Mobile.", ok: "Done" },
    failed: { title: "Payment didn't go through", desc: "Your bank declined it. Check your card details or choose another payment method.", other: "Another method", retry: "Try again" },
    processing: { title: "Confirming your payment", desc: "This can take a minute. Please keep this page open.", doneTitle: "Payment confirmed", doneDesc: "Order GA-20418 is now being processed. You can follow it on the order page.", view: "View order" },
    form: { title: "Edit player account", desc: "PUBG Mobile", id: "Player ID", idHelp: "Digits only, as shown on your in-game profile.", idErr: "Use digits only.", nick: "Account nickname", nickHelp: "Only you see it, e.g. “Main account”.", save: "Save changes", saved: "Changes saved" },
    terms: {
      title: "Gift card terms of use",
      desc: "Illustrative text for review only.",
      agree: "I've read and accept the terms",
      ok: "Accept",
      sections: [
        ["Using the code", "A code works only on its own platform, under the issuer's terms. Check your account region before you buy."],
        ["Region and currency", "Some cards are for one region and won't work on accounts from other regions. Each product page shows its region."],
        ["Seeing your code", "The code appears on the order page once payment is confirmed; you can copy it or send it to your email."],
        ["Keeping it safe", "Don't share a code with anyone before you use it. Our team will never ask you for it."],
        ["Questions", "For a question about a specific order, contact us with the order number."],
      ],
    },
    wide: { title: "Choose a Steam card value", desc: "The value is added to your Steam Wallet in your account's currency.", caption: "Steam card values", value: "Value", region: "Region", price: "Price", pick: "Select", choose: "Continue with this value", any: "Global" },
    media: { title: "Save your player account for next time", desc: "Add your ID once and we'll fill it in for you when you top up.", add: "Add account", later: "Later" },
    rules: [
      "The primary action ends the row, the secondary sits before it. Under 480px actions go full width, primary on top.",
      "Destructive actions are red, never lime, and focus starts on the safe choice.",
      "Confirmations don't close on an outside press: the customer has to choose. Escape means “Cancel”.",
      "While processing there is no close button and Escape is ignored, so payment isn't interrupted.",
      "Focus stays inside and returns to the opener on close. The page behind can't be read or pressed.",
    ],
  },
};

type Copy = typeof T.ar;
type Act = (close: () => void, live: boolean) => ReactNode;

/** Buttons for specimens are not focusable; live ones close the dialog. */
const Opener = ({ label, name, ...rest }: { label: string; name: string } & Omit<ComponentProps<typeof Button>, "children">) => (
  <Button variant="secondary" size="sm" aria-label={`${label}: ${name}`} {...rest}>
    {label}
  </Button>
);

const b = (live: boolean, close: () => void, extra?: () => void) => ({ tabIndex: live ? undefined : -1, onClick: live ? () => (extra ? extra() : close()) : undefined });

/** A static specimen beside a button that opens the real dialog. */
function Demo({ name, open: openLabel, surface, actions, alert, frame = true }: { name: string; open: string; surface: Omit<DialogProps, "actions" | "trigger">; actions?: Act; alert?: boolean; frame?: boolean }) {
  return (
    <Tagged name={name}>
      <DialogSpecimen frame={frame} {...surface} footer={actions ? actions(() => undefined, false) : undefined} />
      <div className="mt-3">
        <Dialog
          trigger={
            <Opener label={openLabel} name={name} />
          }
          {...surface}
          alert={alert}
          actions={actions ? (close) => actions(close, true) : undefined}
        />
      </div>
    </Tagged>
  );
}

function ProcessingDemo({ c }: { c: Copy }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const start = () => {
    setDone(false);
    setOpen(true);
    setTimeout(() => setDone(true), 2600);
  };
  const p = c.processing;
  return (
    <>
      <Opener label={c.open} name={c.names.processing} onClick={start} />
      <Dialog
        open={open}
        onOpenChange={setOpen}
        layout="centered"
        size="sm"
        busy={!done}
        tone={done ? "success" : "processing"}
        title={done ? p.doneTitle : p.title}
        description={done ? p.doneDesc : p.desc}
        closeLabel={c.close}
        stretchActions
        actions={
          done
            ? (close) => (
                // Focus moves to the result's action when processing ends.
                <Button ref={(el) => el?.focus()} onClick={close}>
                  {p.view}
                </Button>
              )
            : undefined
        }
      />
    </>
  );
}

function FormDemo({ c, fullscreen }: { c: Copy; fullscreen?: boolean }) {
  const f = c.form;
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [id, setId] = useState("5123456789");
  const [nick, setNick] = useState("");
  const [saving, setSaving] = useState(false);
  const invalid = !/^\d*$/.test(id);
  const changed = id !== "5123456789" || nick !== "";
  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setOpen(false);
      toast.show({ tone: "success", title: f.saved, compact: true });
    }, 1200);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) {
          setId("5123456789");
          setNick("");
        }
      }}
      trigger={
        <Opener label={c.open} name={fullscreen ? c.names.fullscreen : c.names.form} />
      }
      layout="structured"
      size="md"
      scroll
      mobileFullScreen
      busy={saving}
      title={f.title}
      description={f.desc}
      closeLabel={c.close}
      actions={(close) => (
        <>
          <Button variant="outline" onClick={close} disabled={saving}>
            {c.cancel}
          </Button>
          <Button onClick={save} loading={saving} disabled={!changed || invalid}>
            {f.save}
          </Button>
        </>
      )}
    >
      <div className="flex flex-col gap-5">
        <TextField label={f.id} data-autofocus="" value={id} onChange={(e) => setId(e.target.value)} valueDir="ltr" inputMode="numeric" autoComplete="off" helper={invalid ? undefined : f.idHelp} error={invalid ? f.idErr : undefined} />
        <TextField label={f.nick} optional={c === T.en ? "Optional" : "اختياري"} value={nick} onChange={(e) => setNick(e.target.value)} helper={f.nickHelp} maxLength={30} />
      </div>
    </Dialog>
  );
}

function TermsBody({ c }: { c: Copy }) {
  return (
    <div className="kit-terms">
      {c.terms.sections.map(([h, p]) => (
        <section key={h}>
          <h4>{h}</h4>
          <p>{p}</p>
        </section>
      ))}
    </div>
  );
}

function TermsDemo({ c }: { c: Copy }) {
  const [agreed, setAgreed] = useState(false);
  return (
    <Dialog
      trigger={
        <Opener label={c.open} name={c.names.scroll} />
      }
      onOpenChange={(v) => v && setAgreed(false)}
      layout="structured"
      size="md"
      scroll
      mobileFullScreen
      title={c.terms.title}
      description={c.terms.desc}
      closeLabel={c.close}
      actions={(close) => (
        <>
          <Checkbox label={c.terms.agree} checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="kit-terms__agree" />
          <Button onClick={close} disabled={!agreed}>
            {c.terms.ok}
          </Button>
        </>
      )}
    >
      <TermsBody c={c} />
    </Dialog>
  );
}

type Row = { v: number; region: string; price: number };

function WideBody({ c, locale, live }: { c: Copy; locale: string; live: boolean }) {
  const w = c.wide;
  const rows: Row[] = [
    { v: 10, region: w.any, price: 545 },
    { v: 20, region: w.any, price: 1080 },
    { v: 50, region: w.any, price: 2650 },
  ];
  return (
    <Table
      caption={w.caption}
      rowKey={(r) => String(r.v)}
      rows={rows}
      columns={[
        { key: "v", header: w.value, cell: (r) => <Ltr>{`$${r.v}`}</Ltr> },
        { key: "region", header: w.region, cell: (r) => r.region },
        { key: "price", header: w.price, numeric: true, cell: (r) => <Price locale={locale} amount={r.price} size="sm" wasLabel="" nowLabel="" /> },
        {
          key: "pick",
          header: <span className="ds-sr">{w.pick}</span>,
          cell: (r) => (
            <Button variant={r.v === 20 ? "secondary" : "outline"} size="sm" tabIndex={live ? undefined : -1} aria-pressed={r.v === 20}>
              {w.pick}
            </Button>
          ),
        },
      ]}
    />
  );
}

export function DialogsSection({ locale }: { locale: string }) {
  const c: Copy = locale === "en" ? (T.en as Copy) : T.ar;
  const n = c.names;

  return (
    <Section id="dialogs" title={c.section}>
      <p className="t-body-sm m-0 mb-6 max-w-[70ch]">{c.intro}</p>

      <Block title={c.layoutsTitle}>
        <div className={grid2}>
          <Demo
            name={n.compact}
            open={c.open}
            alert
            surface={{ size: "sm", title: c.logout.title, description: c.logout.desc }}
            actions={(close, live) => (
              <>
                <Button variant="outline" {...b(live, close)}>
                  {c.cancel}
                </Button>
                <Button variant="secondary" icon={<LogOut className="ds-dir" aria-hidden="true" />} {...b(live, close)}>
                  {c.logout.ok}
                </Button>
              </>
            )}
          />
          <Demo
            name={n.start}
            open={c.open}
            alert
            surface={{ layout: "start", tone: "confirm", icon: <Wallet />, title: c.wallet.title, description: c.wallet.desc }}
            actions={(close, live) => (
              <>
                <Button variant="outline" {...b(live, close)}>
                  {c.cancel}
                </Button>
                <Button {...b(live, close)}>{c.wallet.ok}</Button>
              </>
            )}
          />
          <Demo
            name={n.destructive}
            open={c.open}
            alert
            surface={{ layout: "start", tone: "destructive", title: c.remove.title, description: c.remove.desc }}
            actions={(close, live) => (
              <>
                <Button variant="outline" data-autofocus="" {...b(live, close)}>
                  {c.remove.keep}
                </Button>
                <Button variant="danger" {...b(live, close)}>
                  {c.remove.ok}
                </Button>
              </>
            )}
          />
          <Demo
            name={n.warning}
            open={c.open}
            alert
            surface={{ layout: "start", tone: "warning", title: c.leave.title, description: c.leave.desc }}
            actions={(close, live) => (
              <>
                <Button variant="outline" {...b(live, close)}>
                  {c.leave.go}
                </Button>
                <Button data-autofocus="" {...b(live, close)}>
                  {c.leave.stay}
                </Button>
              </>
            )}
          />
        </div>
      </Block>

      <Block title={c.outcomesTitle}>
        <div className={grid2}>
          <Demo
            name={n.success}
            open={c.open}
            surface={{ layout: "centered", size: "sm", tone: "success", title: c.saved.title, description: c.saved.desc, closeLabel: c.close, stretchActions: true }}
            actions={(close, live) => (
              <Button data-autofocus="" {...b(live, close)}>
                {c.saved.ok}
              </Button>
            )}
          />
          <Demo
            name={n.error}
            open={c.open}
            surface={{ layout: "centered", size: "sm", tone: "error", title: c.failed.title, description: c.failed.desc, closeLabel: c.close, stretchActions: true }}
            actions={(close, live) => (
              <>
                <Button variant="outline" data-autofocus="" {...b(live, close)}>
                  {c.failed.retry}
                </Button>
                <Button {...b(live, close)}>{c.failed.other}</Button>
              </>
            )}
          />
          <Tagged name={n.processing}>
            <DialogSpecimen layout="centered" size="sm" tone="processing" title={c.processing.title} description={c.processing.desc} />
            <div className="mt-3">
              <ProcessingDemo c={c} />
            </div>
          </Tagged>
          <Demo
            name={n.media}
            open={c.open}
            surface={{ layout: "centered", size: "sm", media: <Illustration name="player-id" />, title: c.media.title, description: c.media.desc, closeLabel: c.close, stretchActions: true }}
            actions={(close, live) => (
              <>
                <Button variant="ghost" {...b(live, close)}>
                  {c.media.later}
                </Button>
                <Button {...b(live, close)}>{c.media.add}</Button>
              </>
            )}
          />
        </div>
      </Block>

      <Block title={c.contentTitle}>
        <div className={grid2}>
          <Tagged name={n.form}>
            <DialogSpecimen
              layout="structured"
              title={c.form.title}
              description={c.form.desc}
              closeLabel={c.close}
              footer={
                <>
                  <Button variant="outline" tabIndex={-1}>
                    {c.cancel}
                  </Button>
                  <Button tabIndex={-1} disabled>
                    {c.form.save}
                  </Button>
                </>
              }
            >
              <div className="flex flex-col gap-5">
                <TextField label={c.form.id} defaultValue="5123456789" valueDir="ltr" helper={c.form.idHelp} tabIndex={-1} readOnly />
                <TextField label={c.form.nick} optional={locale === "en" ? "Optional" : "اختياري"} helper={c.form.nickHelp} tabIndex={-1} readOnly />
              </div>
            </DialogSpecimen>
            <div className="mt-3">
              <FormDemo c={c} />
            </div>
          </Tagged>
          <Tagged name={n.scroll}>
            <div className="kit-dlg-clamp">
              <DialogSpecimen
                layout="structured"
                scroll
                title={c.terms.title}
                description={c.terms.desc}
                closeLabel={c.close}
                footer={
                  <>
                    <Checkbox label={c.terms.agree} className="kit-terms__agree" tabIndex={-1} />
                    <Button tabIndex={-1} disabled>
                      {c.terms.ok}
                    </Button>
                  </>
                }
              >
                <TermsBody c={c} />
              </DialogSpecimen>
            </div>
            <div className="mt-3">
              <TermsDemo c={c} />
            </div>
          </Tagged>
        </div>
        <div className="mt-7">
          <Tagged name={n.wide}>
            <DialogSpecimen
              layout="structured"
              size="lg"
              title={c.wide.title}
              description={c.wide.desc}
              closeLabel={c.close}
              footer={
                <>
                  <Button variant="outline" tabIndex={-1}>
                    {c.cancel}
                  </Button>
                  <Button tabIndex={-1}>{c.wide.choose}</Button>
                </>
              }
            >
              <WideBody c={c} locale={locale} live={false} />
            </DialogSpecimen>
            <div className="mt-3">
              <Dialog
                trigger={
                  <Opener label={c.open} name={n.wide} />
                }
                layout="structured"
                size="lg"
                scroll
                mobileFullScreen
                title={c.wide.title}
                description={c.wide.desc}
                closeLabel={c.close}
                actions={(close) => (
                  <>
                    <Button variant="outline" onClick={close}>
                      {c.cancel}
                    </Button>
                    <Button onClick={close}>{c.wide.choose}</Button>
                  </>
                )}
              >
                <WideBody c={c} locale={locale} live />
              </Dialog>
            </div>
          </Tagged>
        </div>
      </Block>

      <Block title={c.mobileTitle}>
        <div className="kit-phones">
          <Tagged name={n.fullscreen}>
            <div className="kit-phone">
              <DialogSpecimen
                frame={false}
                layout="structured"
                title={c.form.title}
                description={c.form.desc}
                closeLabel={c.close}
                footer={
                  <>
                    <Button variant="outline" tabIndex={-1}>
                      {c.cancel}
                    </Button>
                    <Button tabIndex={-1}>{c.form.save}</Button>
                  </>
                }
              >
                <div className="flex flex-col gap-5">
                  <TextField label={c.form.id} defaultValue="5123456789" valueDir="ltr" helper={c.form.idHelp} tabIndex={-1} readOnly />
                  <TextField label={c.form.nick} optional={locale === "en" ? "Optional" : "اختياري"} helper={c.form.nickHelp} tabIndex={-1} readOnly />
                </div>
              </DialogSpecimen>
            </div>
            <div className="mt-3">
              <FormDemo c={c} fullscreen />
            </div>
          </Tagged>
          <Tagged name={n.stacked}>
            <div className="kit-phone" data-dim>
              <DialogSpecimen
                frame={false}
                layout="start"
                tone="destructive"
                title={c.remove.title}
                description={c.remove.desc}
                footer={
                  <>
                    <Button variant="outline" tabIndex={-1}>
                      {c.remove.keep}
                    </Button>
                    <Button variant="danger" tabIndex={-1}>
                      {c.remove.ok}
                    </Button>
                  </>
                }
              />
            </div>
          </Tagged>
        </div>
      </Block>

      <Block title={c.rulesTitle}>
        <ul className="kit-bullets">
          {c.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </Block>
    </Section>
  );
}
