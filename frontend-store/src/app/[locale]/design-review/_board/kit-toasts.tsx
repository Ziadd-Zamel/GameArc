"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ds/button";
import { Alert } from "@/components/ds/feedback";
import { ToastView, useToast, type ToastInput } from "@/components/ds/toast";
import { Block, Section, Tagged } from "./kit-ui";

/** Toasts are at most 400px wide, so specimens are shown at their real width. */
const toastGrid = "grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-6 md:grid-cols-[repeat(2,minmax(0,400px))]";

/* Mock content only. Nothing here sends, saves or charges anything. */
const T = {
  ar: {
    section: "الإشعارات المؤقتة (Toasts)",
    intro: "تأكيدات قصيرة تظهر ثم تختفي. لا تحمل أبدًا معلومة يحتاجها العميل وحدها: الأخطاء المهمة تظهر أيضًا في الصفحة.",
    close: "إغلاق الإشعار",
    tonesTitle: "الدلالات",
    structTitle: "الأشكال",
    tryTitle: "جرّبها",
    placeTitle: "المكان والترتيب",
    rulesTitle: "المدة والسلوك",
    criticalTitle: "الأخطاء المهمة لا تكون في الإشعار وحده",
    tones: { success: "نجاح", error: "خطأ", warning: "تحذير", info: "معلومة", neutral: "محايد", loading: "تحميل" },
    s: {
      compact: "سطر واحد مضغوط",
      desc: "عنوان ووصف",
      action: "مع إجراء",
      undo: "مع تراجع",
      dismissible: "قابل للإغلاق",
      persistent: "ثابت حتى يُغلق",
      progress: "مع تقدّم",
      loading: "تحميل ثم نتيجة",
      long: "نص طويل",
    },
    t: {
      success: { tone: "success", title: "أُضيف إلى السلة", description: "بطاقة PlayStation Store بقيمة 50 دولار" },
      error: { tone: "error", title: "تعذّر حفظ معرّف اللاعب", description: "تحقق من الاتصال ثم حاول مرة أخرى." },
      warning: { tone: "warning", title: "تغيّر سعر منتج في سلتك", description: "راجع الإجمالي الجديد قبل الدفع." },
      info: { tone: "info", title: "تم تحديث الأسعار", description: "حسب سعر الصرف اليوم." },
      neutral: { tone: "neutral", title: "نُقل المنتج إلى المفضلة" },
      loading: { tone: "loading", title: "جارٍ التحقق من معرّف اللاعب…" },
      compact: { tone: "success", title: "تم نسخ الكود", compact: true },
      undo: { tone: "neutral", title: "أُزيل من السلة", description: "660 UC لببجي موبايل" },
      persistent: { tone: "info", title: "تغيّرت أسعار بعض المنتجات في سلتك", persistent: true },
      progress: { tone: "info", title: "جارٍ رفع إيصال التحويل", description: "receipt-2048.jpg", progress: 64 },
      verified: { tone: "success", title: "تم التحقق من المعرّف", description: "اسم اللاعب: Mariam_GA" },
      notVerified: { tone: "error", title: "تعذّر التحقق من المعرّف", description: "تأكد من الأرقام ثم حاول مرة أخرى." },
      uploaded: { tone: "success", title: "تم رفع الإيصال", description: "سنراجعه ونحدّث حالة الطلب." },
      long: {
        tone: "warning",
        title: "لم نتمكن من التحقق من معرّف اللاعب الخاص بحساب ببجي موبايل في الوقت الحالي",
        description: "يمكنك المتابعة إلى الدفع، وسنراجع المعرّف قبل تنفيذ الشحن. إن كان المعرّف غير صحيح ستظهر التفاصيل في صفحة الطلب.",
      },
      copyFail: { tone: "error", title: "لم تكتمل عملية الدفع", description: "التفاصيل وخطوات الحل في الصفحة." },
    },
    a: { retry: "إعادة المحاولة", undo: "تراجع", review: "مراجعة السلة", view: "عرض" },
    restored: "أُعيد إلى السلة",
    btn: {
      tones: "كل الدلالات",
      compact: "مضغوط",
      action: "مع إجراء",
      undo: "حذف مع تراجع",
      persistent: "ثابت",
      progress: "رفع مع تقدّم",
      ok: "تحقق ← نجاح",
      fail: "تحقق ← فشل",
      long: "نص طويل",
      stack: "ثلاثة متتالية",
      flood: "خمسة (الحد ثلاثة)",
      clear: "إغلاق الكل",
    },
    place: {
      desktop: "الكمبيوتر: أسفل الشاشة من جهة نهاية القراءة (اليسار بالعربية). الأحدث أقرب للحافة والمجموعة تكبر لأعلى.",
      mobile: "الموبايل: أعلى الشاشة بعرضها، الأحدث في الأعلى. لا تغطي شريط التنقّل السفلي ولا زر الدفع.",
      max: "ثلاثة على الأكثر. عند وصول رابع يغادر أقدم إشعار مؤقت، وتبقى الأخطاء والتحميل.",
    },
    rules: [
      ["سطر واحد", "4.5 ثانية"],
      ["عنوان ووصف", "6 ثوانٍ"],
      ["مع إجراء أو تراجع", "8 ثوانٍ"],
      ["خطأ، تحميل، تقدّم، ثابت", "حتى يُغلق أو يكتمل"],
    ],
    rulesNote: "يتوقف العد عند مرور المؤشر أو التركيز بلوحة المفاتيح، ويُغلق بزر Escape. الخط الرفيع أسفل الإشعار يوضح الوقت المتبقي، ويختفي مع تقليل الحركة. القارئ الصوتي يعلن الإشعار مرة واحدة: بهدوء للعادي وفورًا للخطأ.",
    critical: {
      trigger: "محاكاة فشل الدفع",
      reset: "إخفاء",
      title: "لم تكتمل عملية الدفع",
      body: "رفض البنك العملية ولم يُخصم أي مبلغ من هذه المحاولة. راجع بيانات البطاقة أو اختر وسيلة دفع أخرى.",
      other: "وسيلة دفع أخرى",
      note: "الإشعار ينبّه فقط؛ الشرح والإجراءات تبقى في الصفحة حتى يُحل الأمر.",
    },
  },
  en: {
    section: "Toasts",
    intro: "Short confirmations that appear and leave. Never the only place for something the customer needs: important errors are also shown on the page.",
    close: "Dismiss notification",
    tonesTitle: "Semantics",
    structTitle: "Structures",
    tryTitle: "Try them",
    placeTitle: "Placement and order",
    rulesTitle: "Duration and behaviour",
    criticalTitle: "Important errors never live only in a toast",
    tones: { success: "Success", error: "Error", warning: "Warning", info: "Info", neutral: "Neutral", loading: "Loading" },
    s: {
      compact: "Compact single line",
      desc: "Title and description",
      action: "With action",
      undo: "With undo",
      dismissible: "Dismissible",
      persistent: "Persistent",
      progress: "With progress",
      loading: "Loading, then result",
      long: "Long content",
    },
    t: {
      success: { tone: "success", title: "Added to cart", description: "PlayStation Store card, $50" },
      error: { tone: "error", title: "Couldn't save your Player ID", description: "Check your connection and try again." },
      warning: { tone: "warning", title: "A price in your cart changed", description: "Review the new total before you pay." },
      info: { tone: "info", title: "Prices updated", description: "Based on today's exchange rate." },
      neutral: { tone: "neutral", title: "Moved to your wishlist" },
      loading: { tone: "loading", title: "Checking your Player ID…" },
      compact: { tone: "success", title: "Code copied", compact: true },
      undo: { tone: "neutral", title: "Removed from cart", description: "PUBG Mobile 660 UC" },
      persistent: { tone: "info", title: "Some prices in your cart changed", persistent: true },
      progress: { tone: "info", title: "Uploading your transfer receipt", description: "receipt-2048.jpg", progress: 64 },
      verified: { tone: "success", title: "Player ID verified", description: "Player name: Mariam_GA" },
      notVerified: { tone: "error", title: "Couldn't verify the Player ID", description: "Check the digits and try again." },
      uploaded: { tone: "success", title: "Receipt uploaded", description: "We'll review it and update your order." },
      long: {
        tone: "warning",
        title: "We couldn't verify the Player ID for your PUBG Mobile account right now",
        description: "You can continue to payment, and we'll review the ID before the top-up runs. If the ID is wrong, the details will appear on the order page.",
      },
      copyFail: { tone: "error", title: "Your payment didn't go through", description: "Details and next steps are on the page." },
    },
    a: { retry: "Try again", undo: "Undo", review: "Review cart", view: "View" },
    restored: "Back in your cart",
    btn: {
      tones: "All semantics",
      compact: "Compact",
      action: "With action",
      undo: "Remove with undo",
      persistent: "Persistent",
      progress: "Upload with progress",
      ok: "Verify → success",
      fail: "Verify → failure",
      long: "Long content",
      stack: "Three in a row",
      flood: "Five (limit is three)",
      clear: "Dismiss all",
    },
    place: {
      desktop: "Desktop: bottom corner at the end of the reading direction (right in English). Newest nearest the edge; the stack grows upward.",
      mobile: "Phone: top of the screen, full width, newest on top. Never over the bottom navigation or the pay button.",
      max: "Three at most. When a fourth arrives, the oldest timed toast leaves; errors and loading stay.",
    },
    rules: [
      ["Single line", "4.5 seconds"],
      ["Title and description", "6 seconds"],
      ["With action or undo", "8 seconds"],
      ["Error, loading, progress, persistent", "Until dismissed or done"],
    ],
    rulesNote: "The clock pauses on hover and keyboard focus; Escape dismisses. The hairline along the bottom shows the time left and is hidden with reduced motion. Screen readers hear each toast once: politely, or immediately for errors.",
    critical: {
      trigger: "Simulate a failed payment",
      reset: "Hide",
      title: "Your payment didn't go through",
      body: "The bank declined it and this attempt wasn't charged. Check your card details or choose another payment method.",
      other: "Another payment method",
      note: "The toast only draws attention; the explanation and actions stay on the page until it's resolved.",
    },
  },
};

type Copy = typeof T.ar;

export function ToastsSection({ locale }: { locale: string }) {
  const c: Copy = locale === "en" ? (T.en as Copy) : T.ar;
  const t = c.t as Record<keyof Copy["t"], ToastInput>;
  const toast = useToast();
  const [critical, setCritical] = useState(false);
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const withAction = (x: ToastInput): ToastInput => ({ ...x, action: { label: c.a.retry, onClick: () => toast.show(t.compact) } });
  const withUndo = (x: ToastInput): ToastInput => ({ ...x, action: { label: c.a.undo, undo: true, onClick: () => toast.show({ tone: "success", title: c.restored, compact: true }) } });

  const verify = (ok: boolean) => {
    const id = toast.show(t.loading);
    setTimeout(() => toast.update(id, ok ? t.verified : withAction(t.notVerified)), 1600);
  };
  const upload = () => {
    if (progressTimer.current) clearInterval(progressTimer.current);
    let p = 0;
    const id = toast.show({ ...t.progress, progress: 0 });
    progressTimer.current = setInterval(() => {
      p += 12;
      if (p >= 100) {
        if (progressTimer.current) clearInterval(progressTimer.current);
        toast.update(id, { ...t.uploaded, progress: undefined });
      } else toast.update(id, { progress: p });
    }, 450);
  };

  const tones = ["success", "error", "warning", "info", "neutral", "loading"] as const;
  const spec = (x: ToastInput) => <ToastView toast={x} closeLabel={c.close} staticPreview />;

  return (
    <Section id="toasts" title={c.section}>
      <p className="t-body-sm m-0 mb-6 max-w-[70ch]">{c.intro}</p>

      <Block title={c.tryTitle}>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => tones.forEach((k, i) => setTimeout(() => toast.show(k === "error" ? withAction(t.error) : t[k]), i * 120))}>
            {c.btn.tones}
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.show(t.compact)}>
            {c.btn.compact}
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.show({ ...t.warning, action: { label: c.a.review, onClick: () => undefined } })}>
            {c.btn.action}
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.show(withUndo(t.undo))}>
            {c.btn.undo}
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.show({ ...t.persistent, action: { label: c.a.review, onClick: () => undefined } })}>
            {c.btn.persistent}
          </Button>
          <Button variant="outline" size="sm" onClick={upload}>
            {c.btn.progress}
          </Button>
          <Button variant="outline" size="sm" onClick={() => verify(true)}>
            {c.btn.ok}
          </Button>
          <Button variant="outline" size="sm" onClick={() => verify(false)}>
            {c.btn.fail}
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.show(t.long)}>
            {c.btn.long}
          </Button>
          <Button variant="outline" size="sm" onClick={() => [t.info, t.neutral, t.success].forEach((x, i) => setTimeout(() => toast.show(x), i * 400))}>
            {c.btn.stack}
          </Button>
          <Button variant="outline" size="sm" onClick={() => [t.info, t.neutral, t.success, t.compact, t.warning].forEach((x, i) => setTimeout(() => toast.show(x), i * 250))}>
            {c.btn.flood}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => toast.clear()}>
            {c.btn.clear}
          </Button>
        </div>
      </Block>

      <Block title={c.tonesTitle}>
        <div className={toastGrid}>
          {tones.map((k) => (
            <Tagged key={k} name={c.tones[k]}>
              {spec(k === "error" ? withAction(t.error) : t[k])}
            </Tagged>
          ))}
        </div>
      </Block>

      <Block title={c.structTitle}>
        <div className={toastGrid}>
          <Tagged name={c.s.compact}>{spec(t.compact)}</Tagged>
          <Tagged name={c.s.desc}>{spec(t.success)}</Tagged>
          <Tagged name={c.s.action}>{spec({ ...t.warning, action: { label: c.a.review, onClick: () => undefined } })}</Tagged>
          <Tagged name={c.s.undo}>{spec(withUndo(t.undo))}</Tagged>
          <Tagged name={`${c.s.dismissible} · ${c.s.persistent}`}>{spec({ ...t.persistent, action: { label: c.a.review, onClick: () => undefined } })}</Tagged>
          <Tagged name={c.s.progress}>{spec(t.progress)}</Tagged>
          <Tagged name={c.s.loading}>
            <div className="flex flex-col gap-2">
              {spec(t.loading)}
              {spec(t.verified)}
              {spec(withAction(t.notVerified))}
            </div>
          </Tagged>
          <Tagged name={c.s.long}>{spec(t.long)}</Tagged>
        </div>
      </Block>

      <Block title={c.placeTitle}>
        <div className="kit-place-row">
          <figure className="kit-place" data-device="desktop">
            <div className="kit-place__screen" aria-hidden="true">
              <span className="kit-place__bar" />
              <span className="kit-place__line" />
              <span className="kit-place__line" data-short />
              <div className="kit-place__stack">
                {spec({ ...t.info, compact: true, description: undefined })}
                {spec({ ...t.neutral, compact: true })}
                {spec(t.compact)}
              </div>
            </div>
            <figcaption>{c.place.desktop}</figcaption>
          </figure>
          <figure className="kit-place" data-device="phone">
            <div className="kit-place__screen" aria-hidden="true">
              <div className="kit-place__stack">
                {spec(t.compact)}
                {spec({ ...t.neutral, compact: true })}
              </div>
              <span className="kit-place__line" />
              <span className="kit-place__line" data-short />
              <span className="kit-place__pay" />
              <span className="kit-place__tabbar" />
            </div>
            <figcaption>{c.place.mobile}</figcaption>
          </figure>
        </div>
        <p className="t-body-sm m-0 mt-4">{c.place.max}</p>
      </Block>

      <Block title={c.rulesTitle}>
        <dl className="kit-rules">
          {c.rules.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="t-body-sm m-0 mt-4 max-w-[75ch]">{c.rulesNote}</p>
      </Block>

      <Block title={c.criticalTitle}>
        <div className="flex flex-col items-start gap-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCritical(true);
                toast.show(t.copyFail);
              }}
            >
              {c.critical.trigger}
            </Button>
            {critical ? (
              <Button variant="ghost" size="sm" onClick={() => setCritical(false)}>
                {c.critical.reset}
              </Button>
            ) : null}
          </div>
          {critical ? (
            <Alert
              tone="error"
              title={c.critical.title}
              className="w-full max-w-[640px]"
              actions={
                <>
                  <Button variant="outline" size="sm">
                    {c.a.retry}
                  </Button>
                  <Button variant="text" size="sm">
                    {c.critical.other}
                  </Button>
                </>
              }
            >
              {c.critical.body}
            </Alert>
          ) : null}
          <p className="t-body-sm m-0">{c.critical.note}</p>
        </div>
      </Block>
    </Section>
  );
}
