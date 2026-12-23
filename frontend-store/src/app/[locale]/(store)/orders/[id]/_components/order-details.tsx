"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { CreditCardIcon, TicketIcon } from "lucide-react";
import { Amount } from "@/components/features/catalogue/price";
import { CardHeader, DetailsIcon, OrderIcon } from "@/components/features/order/card-header";
import { CopyCode } from "@/components/features/order/copy-code";
import { OrderStatusBadge } from "@/components/features/order/order-status-badge";
import { OrderThumb } from "@/components/features/order/order-thumb";
import { OrderRow } from "@/components/features/order/order-row";
import { Alert } from "@/components/ui/alert";
import { WhatsappIcon } from "@/components/features/layout/brand-icons";
import { whatsappHref } from "@/lib/store-contact";
import { continueOrder } from "@/lib/purchase/draft";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { toMoney } from "@/lib/utils/localize";

/*
 * What an order's page shows: the status on top, in words for what was bought (a gift card, an ID top-up or a login
 * top-up); under it the product (with the game account or the codes) and the order (number, dates, total). An unpaid
 * order has a button that continues it in the checkout; a failed one has a WhatsApp chat with its number already typed.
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
      <div className="container-page mx-auto flex w-full max-w-[1040px] flex-col gap-4 py-6 lg:py-10">
        {children}
      </div>
    </div>
  );
}

/** `whatsapp`: the store's number, for help with a failed order */
export function OrderDetails({ order: o, whatsapp }: { order: MyOrder; whatsapp: string | null }) {
  const t = useTranslations("Store.order");
  const tp = useTranslations("Store.product");
  const locale = useLocale();

  const type = o.kind === "GIFT_CARD" ? "gift" : o.loginTopup ? "login" : "topup";
  const unpaid = continueOrder(o);
  const codesComing = ["PENDING_PAYMENT", "PAID", "PROCESSING"].includes(o.status);
  // The supplier finished without a code: support sends it, so never "your codes are here"
  const codesMissing = type === "gift" && o.status === "COMPLETED" && o.codes.length === 0;
  // The password is never shown, not even hidden
  const account = Object.entries(o.fields).filter(([kind, v]) => v && kind !== "PASSWORD");

  return (
    <>
      <h1 className="sr-only">{t("title", { n: o.number })}</h1>

      <Alert
        tone={codesMissing ? "warning" : TONE[o.status]}
        title={codesMissing ? t("codesMissingTitle") : t(`stateTitle.${o.status}`, { type })}
      >
        {codesMissing
          ? t("codesMissingText")
          : o.status === "REFUNDED" || o.status === "CANCELED"
            ? null
            : t(`stateText.${o.status}`, { type })}
      </Alert>

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        {/* The product: what was bought and where it goes (the game account, or the card's codes) */}
        <section aria-labelledby="order-product" className={card}>
          <CardHeader
            id="order-product"
            icon={type === "gift" ? TicketIcon : DetailsIcon}
            title={t("productCard")}
          />
          <div className="flex items-center gap-3.5 py-4">
            {o.productImageUrl ? <OrderThumb src={o.productImageUrl} gift={type === "gift"} /> : null}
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
                <bdi dir="ltr" className="break-all tabular-nums">
                  {value}
                </bdi>
              </OrderRow>
            ))}
            {o.playerName ? (
              <OrderRow label={t("player")}>
                <bdi>{o.playerName}</bdi>
              </OrderRow>
            ) : null}
          </dl>
          {o.codes.length ? (
            <div className="mt-3 flex flex-col gap-2.5 border-t border-divider pt-4">
              <h3 className="text-[14px] text-fg-muted">{t("codes")}</h3>
              {o.codes.map((code, i) => (
                <CopyCode
                  key={i}
                  value={code}
                  label={`${t("codes")} ${i + 1}`}
                  texts={{ copy: t("copy"), copied: t("copied") }}
                />
              ))}
              <p className="text-[13px] text-fg-muted">{t("codesNote")}</p>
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
              <OrderStatusBadge status={o.status} size="sm" />
            </OrderRow>
            <OrderRow label={t("date")}>{dateText(o.createdAt, locale)}</OrderRow>
          </dl>
          <div className="flex items-baseline justify-between gap-3 border-t border-divider pt-3.5 font-bold text-fg-strong">
            <span>{t("total")}</span>
            <Amount value={toMoney(o.totalPrice) ?? 0} size="xl" />
          </div>
          {unpaid ? (
            <Link
              href={unpaid.href}
              onClick={unpaid.save}
              className={buttonVariants({ size: "lg", className: "mt-4 w-full" })}
            >
              <CreditCardIcon aria-hidden />
              {t("payNow")}
            </Link>
          ) : null}
          {(o.status === "FAILED" || codesMissing) && whatsapp ? (
            <a
              href={whatsappHref(whatsapp, t("whatsappText", { n: o.number }))}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#25d366] px-5 text-[16px] font-bold text-white no-underline shadow-[0_10px_22px_-12px_rgb(37_211_102/0.9)] outline-none transition-colors hover:bg-[#1fbe5b] focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-focus-ring"
            >
              <WhatsappIcon className="size-6" />
              {t("whatsapp")}
            </a>
          ) : null}
        </section>
      </div>
    </>
  );
}
