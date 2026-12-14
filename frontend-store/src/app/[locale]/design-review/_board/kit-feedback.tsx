"use client";

import { useState } from "react";
import { Button } from "@/components/ds/button";
import { Alert } from "@/components/ds/feedback";
import { InlineLoading, Loading, ProgressBar, SkeletonCard, SkeletonList, SkeletonText, Spinner } from "@/components/ds/status";
import { Block, grid2, grid3, Section, Tagged } from "./kit-ui";

const T = {
  ar: {
    alerts: "التنبيهات والإشعارات",
    alertTitle: "التنبيهات داخل الصفحة",
    a: {
      info: { t: "يصلك الكود على بريدك الإلكتروني", b: "تأكد من كتابة البريد بشكل صحيح، فلا يمكن تغييره بعد الدفع." },
      success: { t: "تم حفظ معرّف اللاعب", b: "سنملؤه لك تلقائيًا في المرة القادمة." },
      warning: { t: "التحقق من الحساب غير متاح الآن", b: "يمكنك المتابعة، وسنراجع المعرّف قبل تنفيذ الشحن." },
      error: { t: "رفض البنك عملية الدفع", b: "راجع بيانات البطاقة أو جرّب وسيلة دفع أخرى. إن ظهر خصم في حسابك البنكي تواصل معنا برقم الطلب." },
      neutral: { t: "تم تحديث سياسة الاسترداد", b: "تسري التعديلات على الطلبات الجديدة فقط." },
      loading: { t: "جارٍ تأكيد الدفع", b: "قد يستغرق ذلك دقيقة. لا تغلق الصفحة." },
    },
    retry: "إعادة المحاولة",
    other: "وسيلة دفع أخرى",
    details: "عرض التفاصيل",
    dismiss: "إغلاق التنبيه",
    cases: { full: "عنوان ووصف وإجراءات", titleOnly: "عنوان فقط", noIcon: "بدون أيقونة", dismissible: "قابل للإغلاق", long: "نص طويل على عدة أسطر" },
    longBody: "قد نراجع بعض طلبات الشحن يدويًا للتأكد من وصول الرصيد إلى الحساب الصحيح. إذا تأخر التسليم سيظهر سبب التأخير في صفحة الطلب، ويمكنك متابعة حالته من هناك أو التواصل مع الدعم برقم الطلب.",
    restore: "إظهار التنبيه مرة أخرى",
    states: "التحميل والحالات",
    loadingTitle: "التحميل والتقدّم",
    spinner: "مؤشر دوّار",
    inline: "جارٍ تحميل الطلبات…",
    upload: "رفع إيصال التحويل",
    verifying: "جارٍ التحقق من الدفع",
    skeletons: "هياكل التحميل",
    sk: { text: "نص", card: "بطاقة", list: "قائمة" },
    loadingOrders: "جارٍ تحميل الطلبات",
  },
  en: {
    alerts: "Alerts and notifications",
    alertTitle: "Inline alerts",
    a: {
      info: { t: "Your code arrives by email", b: "Check that your email is correct; it can't be changed after payment." },
      success: { t: "Player ID saved", b: "We'll fill it in for you next time." },
      warning: { t: "Account check is unavailable right now", b: "You can continue; we'll review the ID before the top-up runs." },
      error: { t: "Your bank declined the payment", b: "Check your card details or try another payment method. If your bank shows a charge, contact us with the order number." },
      neutral: { t: "Our refund policy was updated", b: "The changes apply to new orders only." },
      loading: { t: "Confirming your payment", b: "This can take a minute. Please keep this page open." },
    },
    retry: "Try again",
    other: "Use another method",
    details: "View details",
    dismiss: "Dismiss alert",
    cases: { full: "Title, description, actions", titleOnly: "Title only", noIcon: "Without icon", dismissible: "Dismissible", long: "Long, multi-line text" },
    longBody: "We may review some top-ups by hand to make sure the balance reaches the right account. If delivery is delayed, the reason will appear on the order page, where you can follow it or contact support with the order number.",
    restore: "Show the alert again",
    states: "Loading and states",
    loadingTitle: "Loading and progress",
    spinner: "Spinner",
    inline: "Loading your orders…",
    upload: "Uploading transfer receipt",
    verifying: "Verifying payment",
    skeletons: "Skeletons",
    sk: { text: "Text", card: "Card", list: "List" },
    loadingOrders: "Loading orders",
  },
};

type Copy = typeof T.ar;
const copy = (locale: string): Copy => (locale === "en" ? (T.en as Copy) : T.ar);

/* ------------------------------------------------------------------------------------------------ */

export function FeedbackSection({ locale }: { locale: string }) {
  const c = copy(locale);
  const [dismissed, setDismissed] = useState(false);
  const tones = ["info", "success", "warning", "error", "neutral", "loading"] as const;
  return (
    <Section id="feedback" title={c.alerts}>
      <Block title={c.alertTitle}>
        <div className="flex flex-col gap-7">
          <Tagged name={c.cases.full}>
            <div className={grid2}>
              {tones.map((tone) => (
                <Alert
                  key={tone}
                  tone={tone}
                  title={c.a[tone].t}
                  actions={
                    tone === "error" ? (
                      <>
                        <Button variant="outline" size="sm">
                          {c.retry}
                        </Button>
                        <Button variant="text" size="sm">
                          {c.other}
                        </Button>
                      </>
                    ) : tone === "warning" ? (
                      <Button variant="text" size="sm">
                        {c.details}
                      </Button>
                    ) : undefined
                  }
                >
                  {c.a[tone].b}
                </Alert>
              ))}
            </div>
          </Tagged>
          <div className={grid2}>
            <Tagged name={c.cases.titleOnly}>
              <div className="flex flex-col gap-3">
                <Alert tone="success" title={c.a.success.t} />
                <Alert tone="info" title={c.a.info.t} />
              </div>
            </Tagged>
            <Tagged name={`${c.cases.noIcon} · ${c.cases.dismissible}`}>
              <div className="flex flex-col gap-3">
                <Alert tone="neutral" icon={false} title={c.a.neutral.t}>
                  {c.a.neutral.b}
                </Alert>
                {!dismissed ? (
                  <Alert tone="success" title={c.a.success.t} onDismiss={() => setDismissed(true)} dismissLabel={c.dismiss}>
                    {c.a.success.b}
                  </Alert>
                ) : (
                  <Button variant="text" size="sm" onClick={() => setDismissed(false)}>
                    {c.restore}
                  </Button>
                )}
              </div>
            </Tagged>
          </div>
          <Tagged name={c.cases.long}>
            <Alert tone="warning" title={c.a.warning.t} onDismiss={() => undefined} dismissLabel={c.dismiss} actions={<Button variant="text" size="sm">{c.details}</Button>}>
              {c.longBody}
            </Alert>
          </Tagged>
        </div>
      </Block>
    </Section>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export function StatesSection({ locale }: { locale: string }) {
  const c = copy(locale);
  return (
    <Section id="states" title={c.states}>
      <Block title={c.loadingTitle}>
        <div className={grid2}>
          <div className="flex flex-col gap-6">
            <Tagged name={c.spinner}>
              <div className="flex items-center gap-5">
                <Spinner size="sm" tone="royal" />
                <Spinner size="md" tone="royal" />
                <Spinner size="lg" tone="royal" />
                <Spinner size="xl" tone="royal" label={c.loadingOrders} />
              </div>
            </Tagged>
            <InlineLoading>{c.inline}</InlineLoading>
          </div>
          <div className="flex flex-col gap-6">
            <ProgressBar label={c.upload} value={64} valueText="64%" />
            <ProgressBar label={c.verifying} />
            <ProgressBar label={locale === "en" ? "Daily reward" : "مكافأة اليوم"} value={80} valueText="4 / 5" tone="lime" />
          </div>
        </div>
      </Block>

      <Block title={c.skeletons}>
        <Loading label={c.loadingOrders}>
          <div className={grid3}>
            <Tagged name={c.sk.text}>
              <SkeletonText lines={4} />
            </Tagged>
            <Tagged name={c.sk.card}>
              <SkeletonCard />
            </Tagged>
            <Tagged name={c.sk.list}>
              <SkeletonList rows={3} />
            </Tagged>
          </div>
        </Loading>
      </Block>

    </Section>
  );
}
