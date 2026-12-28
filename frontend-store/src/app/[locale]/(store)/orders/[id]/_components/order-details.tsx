"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { CreditCardIcon, RotateCcwIcon, TicketIcon } from "lucide-react";
import { Amount } from "@/components/features/catalogue/price";
import { CardHeader, DetailsIcon, OrderIcon } from "@/components/features/order/card-header";
import { CopyCode } from "@/components/features/order/copy-code";
import { OrderStatusBadge } from "@/components/features/order/order-status-badge";
import { PaymentChoice, pickMethod } from "@/components/features/payment/payment-choice";
import { OrderThumb } from "@/components/features/order/order-thumb";
import { OrderRow } from "@/components/features/order/order-row";
import { Alert } from "@/components/ui/alert";
import { WhatsappIcon } from "@/components/features/layout/brand-icons";
import { whatsappHref } from "@/lib/store-contact";
import { buyAgain } from "@/lib/purchase/draft";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogHeading,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCancelOrder, useErrorMessage, useErrorToast, usePayOrder } from "@/hooks";
import { Link } from "@/i18n/navigation";
import { queryKeys } from "@/lib/query/keys";
import { toMoney } from "@/lib/utils/localize";
import { splitCodes } from "@/lib/utils/split-codes";
import { steamCountryName } from "@/lib/utils/steam-countries";
import { HowTo } from "@/components/features/product/content";

import { NewSteamInvite } from "./new-steam-invite";
import { OrderReview } from "./order-review";

/*
 * What an order's page shows: the status on top, in words for what was bought (a gift card, an ID top-up or a login
 * top-up); under it the product (with the game account or the codes) and the order (number, dates, total). An unpaid
 * order has a button that opens its payment page, one that cancels it, and says what to do when it was already
 * paid; a finished one can be bought again. Every order has a WhatsApp chat with its number already typed.
 */
const card = "rounded-[20px] bg-surface p-[clamp(16px,2.4vw,22px)] shadow-sm";

const TONE: Record<OrderStatus, "warning" | "loading" | "success" | "error" | "neutral"> = {
  PENDING_PAYMENT: "warning",
  PAID: "loading",
  PROCESSING: "loading",
  COMPLETED: "success",
  FAILED: "error",
  REFUNDED: "neutral",
  CANCELED: "neutral",
};

const dateText = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));

/** The page's frame */
export function OrderFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <div className="container-page mx-auto flex w-full max-w-[1200px] flex-col gap-4 py-6 lg:py-10">
        {children}
      </div>
    </div>
  );
}

/** A gift card finished by the supplier without a code */
const codesMissingOn = (o: MyOrder) =>
  o.kind === "GIFT_CARD" && o.status === "COMPLETED" && o.codes.length === 0;

/** Opens the order's payment page: the open one, or a new one when it ran out or was refused. Another way to pay may be picked */
function PayOrder({ order: { id, paymentProvider }, methods }: { order: MyOrder; methods: PaymentMethod[] }) {
  const t = useTranslations("Store.order");
  const qc = useQueryClient();
  const pay = usePayOrder();
  const [wanted, setWanted] = React.useState<PaymentProvider | null>(null);
  const method = pickMethod(methods, wanted ?? paymentProvider);
  const { message } = useErrorMessage(pay.error);
  useErrorToast(pay.error, message);

  // Back from the payment page with the browser's back button: the page returns as it was left, with the button still busy
  const { reset } = pay;
  React.useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      reset();
      void qc.invalidateQueries({ queryKey: queryKeys.orders.one(id) });
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [id, qc, reset]);

  const busy = pay.isPending || pay.isSuccess;
  return (
    <div className="mt-4 flex flex-col gap-4">
      {method && (methods.length > 1 || method === "JUST2PAY") ? (
        <PaymentChoice methods={methods} value={method} onChange={setWanted} disabled={busy} />
      ) : null}
      <Button
        size="lg"
        className="w-full"
        loading={busy}
        onClick={() =>
          // Paid or cancelled meanwhile: the order's new status decides what the page shows
          pay.mutate(
            { id, paymentProvider: method },
            { onError: () => void qc.invalidateQueries({ queryKey: queryKeys.orders.one(id) }) },
          )
        }
      >
        <CreditCardIcon aria-hidden />
        {t("payNow")}
      </Button>
    </div>
  );
}

/** Cancels an unpaid order, after asking once */
function CancelOrder({ id }: { id: string }) {
  const t = useTranslations("Store.order.cancel");
  const cancel = useCancelOrder();
  const { message } = useErrorMessage(cancel.error);
  useErrorToast(cancel.error, message);
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="mt-2 w-full">
          {t("action")}
        </Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogHeading>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("text")}</DialogDescription>
          </DialogHeading>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("keep")}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            loading={cancel.isPending}
            onClick={() => cancel.mutate(id, { onSettled: () => setOpen(false) })}
          >
            {t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** `whatsapp`: the store's number, for help with the order */
export function OrderDetails({
  order: o,
  whatsapp,
  paymentMethods,
}: {
  order: MyOrder;
  whatsapp: string | null;
  paymentMethods: PaymentMethod[];
}) {
  const t = useTranslations("Store.order");
  const tp = useTranslations("Store.product");
  const tc = useTranslations("Store.checkout");
  const tpay = useTranslations("Store.payChoice");
  const locale = useLocale();

  const type =
    o.kind === "GIFT_CARD" ? "gift" : o.kind === "STEAM_GAME" ? "steam" : o.loginTopup ? "login" : "topup";
  // A game is owned once: nothing to buy again after it arrived
  const again = type === "steam" && o.status === "COMPLETED" ? null : buyAgain(o);
  // A gift that needs the customer: to accept it in Steam, or a new link
  const steamStep = o.status === "PROCESSING" ? o.waitingFor : null;
  const waiting = o.status === "PENDING_PAYMENT";
  // A product no longer sold can't be paid for
  const payable = waiting && Boolean(o.productSlug && o.packageId);
  const refused = waiting && o.paymentFailed;
  const needsHelp = o.status === "FAILED" || codesMissingOn(o);
  const codesComing = ["PENDING_PAYMENT", "PAID", "PROCESSING"].includes(o.status);
  // The supplier finished without a code: support sends it, so never "your codes are here"
  const codesMissing = codesMissingOn(o);
  const codes = splitCodes(o.codes);
  const steps = (o.steps ?? []).map((s) => s.text).filter(Boolean);
  const discount = toMoney(o.discountAmount) ?? 0;
  const units = o.quantity * o.deliverTimes;
  // The password is never shown, not even hidden
  const account = Object.entries(o.fields).filter(([kind, v]) => v && kind !== "PASSWORD");

  return (
    <>
      <h1 className="sr-only">{t("title", { n: o.number })}</h1>

      <Alert
        tone={codesMissing || steamStep ? "warning" : refused ? "error" : TONE[o.status]}
        title={
          codesMissing
            ? t("codesMissingTitle")
            : steamStep
              ? t(`steam.title.${steamStep}`)
              : refused
                ? t("refusedTitle")
                : t(`stateTitle.${o.status}`, { type })
        }
      >
        {codesMissing
          ? t("codesMissingText")
          : steamStep
            ? t(`steam.text.${steamStep}`)
            : o.status === "REFUNDED" || o.status === "CANCELED"
              ? null
              : refused
                ? t(payable ? "refusedText" : "refusedGone")
                : t(`stateText.${o.status}`, { type })}
      </Alert>

      {steamStep === "NEW_INVITE" ? <NewSteamInvite order={o} className={card} /> : null}
      {steamStep === "ACCEPT_GIFT" ? (
        <section aria-labelledby="accept-gift" className={card}>
          <h2 id="accept-gift" className="mb-4 font-heading text-[18px] font-extrabold text-fg-strong">
            {t("steam.howTitle")}
          </h2>
          <HowTo
            steps={(["open", "friend", "accept"] as const).map((k) => t(`steam.how.${k}`))}
            heading={false}
          />
        </section>
      ) : null}

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        {/* The product: what was bought and where it goes (the game account, or the card's codes) */}
        <section aria-labelledby="order-product" className={card}>
          <CardHeader
            id="order-product"
            icon={type === "gift" ? TicketIcon : DetailsIcon}
            title={t("productCard")}
          />
          <div className="flex items-center gap-3.5 py-4">
            {o.productImageUrl ? <OrderThumb src={o.productImageUrl} gift={o.kind !== "TOPUP"} /> : null}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <strong className="text-[17px] text-fg-strong">
                <bdi>{o.productName}</bdi>
              </strong>
              <span className="text-[14px] text-fg-body">
                <bdi>{o.packageName}</bdi>
                {o.quantity > 1 ? (
                  <>
                    {" "}
                    <bdi dir="ltr">× {o.quantity}</bdi>
                  </>
                ) : null}
              </span>
            </div>
          </div>
          <dl className="-mb-3">
            <OrderRow label={t("method")}>{t(`methods.${type}`)}</OrderRow>
            {account.map(([kind, value]) => (
              <OrderRow key={kind} label={tp(`fields.${kind as CheckoutFieldKind}`)}>
                {kind === "STEAM_COUNTRY" ? (
                  steamCountryName(value, locale)
                ) : (
                  <bdi dir="ltr" className="break-all tabular-nums">
                    {value}
                  </bdi>
                )}
              </OrderRow>
            ))}
            {o.deliverTimes > 1 ? (
              <OrderRow label={t("delivery2")}>
                {/* Only one of the two arrived so far, or at all: said plainly */}
                {o.deliveredUnits && o.deliveredUnits < units
                  ? t("arrived", { n: o.deliveredUnits, total: units })
                  : t("twice")}
              </OrderRow>
            ) : null}
            {o.playerName ? (
              <OrderRow label={t("player")}>
                <bdi>{o.playerName}</bdi>
              </OrderRow>
            ) : null}
          </dl>
          {codes.length ? (
            <div className="mt-3 flex flex-col gap-2.5 border-t border-divider pt-4">
              <h3 className="text-[14px] text-fg-muted">{t("codes")}</h3>
              {/* Several codes: said plainly, so nobody pastes them together or stops after the first */}
              {codes.length > 1 ? (
                <Alert size="sm" tone="info" title={t("severalCodes", { n: codes.length })}>
                  {t("severalCodesText")}
                </Alert>
              ) : null}
              {codes.map((code, i) => (
                <CopyCode
                  key={i}
                  value={code}
                  label={codes.length > 1 ? t("codeOf", { i: i + 1, n: codes.length }) : t("codes")}
                  showLabel={codes.length > 1}
                  texts={{ copy: t("copy"), copied: t("copied") }}
                />
              ))}
              <p className="text-[13px] text-fg-muted">{t("codesNote")}</p>
              {steps.length ? (
                <div className="mt-1 border-t border-divider pt-4">
                  <h3 className="mb-3 text-[15px] font-bold text-fg-strong">{t("redeem")}</h3>
                  <HowTo steps={steps} heading={false} />
                </div>
              ) : null}
            </div>
          ) : type === "gift" && codesComing ? (
            <p className="mt-3 border-t border-divider pt-3 text-[14px] text-fg-muted">{t("codesSoon")}</p>
          ) : null}
        </section>

        {/* The order: its number, status, dates and total */}
        <section aria-labelledby="order-summary" className={card}>
          <CardHeader id="order-summary" icon={OrderIcon} title={t("summary")} />
          <dl className="[&>:first-child]:border-t-0">
            <OrderRow label={t("number")}>
              <bdi dir="ltr" className="tabular-nums">
                {o.number}
              </bdi>
            </OrderRow>
            <OrderRow label={t("state")}>
              <OrderStatusBadge
                status={o.status}
                refused={o.paymentFailed}
                waitingFor={o.waitingFor}
                size="sm"
              />
            </OrderRow>
            <OrderRow label={t("date")}>{dateText(o.createdAt, locale)}</OrderRow>
            {/* Just2Pay payments are simulated for now: said on the order too */}
            {o.paidAt && o.paymentProvider === "JUST2PAY" ? (
              <OrderRow label={t("paidBy")}>
                <span className="flex flex-wrap items-center gap-2">
                  <bdi>Just2Pay</bdi>
                  {o.isTest ? (
                    <Badge tone="warning" size="sm">
                      {tpay("test")}
                    </Badge>
                  ) : null}
                </span>
              </OrderRow>
            ) : null}
            {discount && o.discountKind ? (
              <>
                <OrderRow label={t("price")}>
                  <Amount value={(toMoney(o.totalPrice) ?? 0) + discount} size="sm" />
                </OrderRow>
                <OrderRow label={tc(`discount.${o.discountKind}`, { code: o.couponCode ?? "" })}>
                  <span className="[&_*]:text-lime-text">
                    <Amount value={-discount} size="sm" />
                  </span>
                </OrderRow>
              </>
            ) : null}
          </dl>
          <div className="flex items-baseline justify-between gap-3 border-t border-divider pt-3.5 font-bold text-fg-strong">
            <span>{t("total")}</span>
            <Amount value={toMoney(o.totalPrice) ?? 0} size="xl" />
          </div>
          {payable ? <PayOrder order={o} methods={paymentMethods} /> : null}
          {waiting ? (
            <p className="mt-3 text-[13px] leading-[1.7] text-fg-muted">
              <strong className="text-fg-body">{t("alreadyPaid")}</strong> {t("closesAlone")}
            </p>
          ) : null}
          {again ? (
            <Link
              href={again.href}
              onClick={again.save}
              className={buttonVariants({ size: "lg", className: "mt-4 w-full" })}
            >
              <RotateCcwIcon aria-hidden />
              {t("buyAgain")}
            </Link>
          ) : null}
          {whatsapp ? (
            <a
              href={whatsappHref(whatsapp, t("whatsappText", { n: o.number }))}
              target="_blank"
              rel="noopener noreferrer"
              className={
                needsHelp
                  ? "mt-4 flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#25d366] px-5 text-[16px] font-bold text-navy no-underline shadow-[0_10px_22px_-12px_rgb(37_211_102/0.9)] outline-none transition-colors hover:bg-[#1fbe5b] focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-focus-ring"
                  : buttonVariants({ variant: "outline", size: "lg", className: "mt-3 w-full" })
              }
            >
              <WhatsappIcon className={needsHelp ? "size-6" : "size-5 text-[#1a9e4b]"} />
              {t(needsHelp ? "whatsapp" : "help")}
            </a>
          ) : null}
          {waiting ? <CancelOrder id={o.id} /> : null}
        </section>

        <OrderReview order={o} className={card} />
      </div>
    </>
  );
}
