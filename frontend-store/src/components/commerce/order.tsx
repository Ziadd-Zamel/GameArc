"use client";

import { ChevronRight, Eye, EyeOff, KeyRound, Zap } from "lucide-react";
import { useState, type ReactNode } from "react";
import { StatusBadge, type OrderStatus } from "@/components/ds/badge";
import { CopyValue, KeyValue, Timeline } from "@/components/ds/display";
import { Button, IconButton } from "@/components/ds/button";
import { Ltr } from "@/components/ds/root";
import { Link } from "@/i18n/navigation";
import { ArtFrame, ArtPending } from "./art";
import { useCommerce } from "./i18n";
import { Amount } from "./price";
import type { Artwork, OrderStatusCode, ProductKind } from "./types";

/**
 * Orders and digital delivery, on the backend's real statuses:
 * PENDING_PAYMENT → PAID → PROCESSING → COMPLETED, or FAILED / REFUNDED / CANCELED.
 * Gift card codes exist only once delivered, and only for the order's owner.
 */

const BADGE: Record<OrderStatusCode, OrderStatus> = {
  PENDING_PAYMENT: "awaiting",
  PAID: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  REFUNDED: "refunded",
  CANCELED: "cancelled",
};

export const STATUS_TEXT = {
  ar: { PENDING_PAYMENT: "بانتظار الدفع", PAID: "تم الدفع", PROCESSING: "قيد التنفيذ", COMPLETED: "مكتمل", FAILED: "تعذّر التنفيذ", REFUNDED: "تم الاسترداد", CANCELED: "ملغي" },
  en: { PENDING_PAYMENT: "Awaiting payment", PAID: "Paid", PROCESSING: "Processing", COMPLETED: "Completed", FAILED: "Couldn't complete", REFUNDED: "Refunded", CANCELED: "Cancelled" },
} as const;

export function OrderStatusTag({ status, size = "sm" }: { status: OrderStatusCode; size?: "sm" | "md" }) {
  const { locale } = useCommerce();
  return (
    <StatusBadge status={BADGE[status]} size={size}>
      {STATUS_TEXT[locale][status]}
    </StatusBadge>
  );
}

export type OrderSummaryData = {
  id: string;
  number: number;
  product: string;
  pkg: string;
  kind: ProductKind;
  art: Artwork | null;
  ratio: "5/7" | "3/4" | "1/1";
  quantity: number;
  total: number;
  status: OrderStatusCode;
  date: string;
  href: string;
};

const OrderNo = ({ n }: { n: number }) => <Ltr>#{n}</Ltr>;

/** Order card for the account's order list. */
export function OrderCard({ order }: { order: OrderSummaryData }) {
  return (
    <article className="cm-ocard">
      <span className="cm-ocard__thumb">{order.art ? <ArtFrame art={order.art} ratio={order.ratio} sizes="56px" /> : <ArtPending ratio={order.ratio} name={order.product} />}</span>
      <div className="cm-ocard__body">
        <div className="cm-ocard__top">
          <span className="cm-ocard__no">
            <OrderNo n={order.number} />
          </span>
          <OrderStatusTag status={order.status} />
        </div>
        <h3 className="cm-ocard__title">
          <Link href={order.href} className="cm-link" dir="auto">
            {order.product}
          </Link>
        </h3>
        <span className="cm-ocard__pkg" dir="auto">
          {order.pkg}
          {order.quantity > 1 ? <> <Ltr>× {order.quantity}</Ltr></> : null}
        </span>
        <div className="cm-ocard__foot">
          <span className="cm-ocard__date">{order.date}</span>
          <Amount value={order.total} size="sm" />
        </div>
      </div>
    </article>
  );
}

/** Compact order row (dense lists, search by order number). */
export function OrderRow({ order }: { order: OrderSummaryData }) {
  return (
    <li className="cm-orow">
      <span className="cm-orow__no">
        <OrderNo n={order.number} />
      </span>
      <Link href={order.href} className="cm-link cm-orow__name" dir="auto">
        {order.product} · {order.pkg}
      </Link>
      <OrderStatusTag status={order.status} />
      <Amount value={order.total} size="sm" />
      <ChevronRight className="ds-dir cm-orow__chev" aria-hidden="true" />
    </li>
  );
}

/** Progress timeline from the real status. Failure branches end the line where it stopped. */
export function OrderProgress({ status, times, label }: { status: OrderStatusCode; times?: Partial<Record<OrderStatusCode, string>>; label: string }) {
  const { locale } = useCommerce();
  const T = STATUS_TEXT[locale];
  const main: OrderStatusCode[] = ["PENDING_PAYMENT", "PAID", "PROCESSING", "COMPLETED"];
  if (status === "CANCELED") {
    return <Timeline label={label} items={[{ title: T.PENDING_PAYMENT, time: times?.PENDING_PAYMENT, state: "done" }, { title: <OrderStatusTag status="CANCELED" />, time: times?.CANCELED, state: "current" }]} />;
  }
  if (status === "FAILED" || status === "REFUNDED") {
    type Step = { title: ReactNode; time?: string; state: "done" | "current" | "todo" };
    const items: Step[] = main.slice(0, 3).map((s) => ({ title: T[s], time: times?.[s], state: "done" }));
    items.push({ title: status === "FAILED" ? <OrderStatusTag status="FAILED" /> : T.FAILED, time: times?.FAILED, state: status === "FAILED" ? "current" : "done" });
    if (status === "REFUNDED") items.push({ title: <OrderStatusTag status="REFUNDED" />, time: times?.REFUNDED, state: "current" });
    return <Timeline label={label} items={items} />;
  }
  const at = main.indexOf(status);
  return <Timeline label={label} items={main.map((s, i) => ({ title: T[s], time: times?.[s], state: i < at || status === "COMPLETED" ? "done" : i === at ? "current" : "todo" }))} />;
}

/** Order information block. */
export function OrderInfo({ rows }: { rows: { key: string; value: ReactNode; total?: boolean }[] }) {
  return <KeyValue rows={rows} />;
}

/**
 * Gift card code. Masked until the owner reveals it (useful on a shared screen), always LTR, copy with the
 * approved CopyValue. Codes here are mock values.
 */
export function GiftCode({ code, texts, defaultRevealed = false }: { code: string; texts: { reveal: string; hide: string; copy: string; copied: string; failed: string; label: string }; defaultRevealed?: boolean }) {
  const [shown, setShown] = useState(defaultRevealed);
  return (
    <div className="cm-code">
      <span className="cm-code__label">
        <KeyRound aria-hidden="true" />
        {texts.label}
      </span>
      <div className="cm-code__row">
        {shown ? (
          <CopyValue value={code} copyLabel={texts.copy} copiedLabel={texts.copied} failedLabel={texts.failed} />
        ) : (
          <bdi dir="ltr" className="cm-code__masked" aria-label={texts.label}>
            {code.replace(/[A-Z0-9]/gi, "•")}
          </bdi>
        )}
        <IconButton label={shown ? texts.hide : texts.reveal} size="sm" variant="outline" onClick={() => setShown((v) => !v)} aria-pressed={shown}>
          {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </IconButton>
      </div>
    </div>
  );
}

/** Delivery information: what arrives where, by product kind. */
export function DeliveryInfo({ kind, account, texts }: { kind: ProductKind; account?: string; texts: { topup: string; gift: string; to: string } }) {
  const Icon = kind === "TOPUP" ? Zap : KeyRound;
  return (
    <div className="cm-deliv">
      <span className="cm-deliv__icon" aria-hidden="true">
        <Icon />
      </span>
      <div>
        <p className="cm-deliv__text">{kind === "TOPUP" ? texts.topup : texts.gift}</p>
        {account ? (
          <p className="cm-deliv__to">
            {texts.to} <bdi dir="ltr">{account}</bdi>
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Payment status line on an order: paid, waiting, or a problem with a retry action. */
export function PaymentStatus({ state, method, amount, texts, onRetry }: { state: "paid" | "waiting" | "issue"; method?: string; amount: number; texts: { paid: string; waiting: string; issue: string; retry: string }; onRetry?: () => void }) {
  return (
    <div className="cm-paystat" data-state={state}>
      <span className="cm-paystat__dot" aria-hidden="true" />
      <span className="cm-paystat__text">
        <strong>{state === "paid" ? texts.paid : state === "waiting" ? texts.waiting : texts.issue}</strong>
        {method ? <span>{method}</span> : null}
      </span>
      <Amount value={amount} size="sm" />
      {state !== "paid" && onRetry ? (
        <Button size="sm" variant={state === "issue" ? "primary" : "secondary"} onClick={onRetry}>
          {texts.retry}
        </Button>
      ) : null}
    </div>
  );
}
