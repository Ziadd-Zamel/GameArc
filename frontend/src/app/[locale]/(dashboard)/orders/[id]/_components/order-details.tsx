"use client";

import {
  Ban,
  Check,
  ChevronDown,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  Eye,
  EyeOff,
  FlaskConical,
  Gamepad2,
  Gift,
  Loader2,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Send,
  TrendingUp,
  Truck,
  Undo2,
  UserRound,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import CopyButton from "@/components/shared/copy-button";
import { ConfirmActionAlert } from "@/components/shared/dialogs/confirm-action-alert";
import PageHeader from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import ProviderAvatar from "../../../compare/_components/provider-avatar";
import { OrderKindBadge } from "../../_components/order-kind-badge";
import { AttemptStatusBadge, OrderStatusBadge } from "../../_components/order-status-badge";
import { useOrderActions } from "../../_hooks/use-order-actions";
import CheckPaymentButton from "../../../payments/_components/check-payment-button";
import { PaymentStatusBadge } from "../../../payments/_components/payment-status-badge";

/** While providers are working on it, the page reads the order again every few seconds */
const LIVE_EVERY_MS = 5_000;

type Format = ReturnType<typeof useFormatter>;
const moneyOf = (format: Format) => (value: string | number, currency: string) =>
  format.number(Number(value), { style: "currency", currency });
const dateOf = (format: Format) => (value: string | null) =>
  value ? format.dateTime(new Date(value), { dateStyle: "medium", timeStyle: "short" }) : null;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm not-last:border-b not-last:border-border-default">
      <span className="shrink-0 text-weaker">{label}</span>
      <span className="min-w-0 text-end font-medium text-strong">{children}</span>
    </div>
  );
}

// ── Actions ─────────────────────────────────────────────────────────────

function MarkPaidDialog({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const { markPaid } = useOrderActions();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState("MANUAL");
  const [reference, setReference] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="rounded-lg">
          <Wallet className="size-4" />
          {t("mark_paid")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("mark_paid_title", { number: order.number })}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-weaker">{t("mark_paid_hint")}</p>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>{t("payment_method")}</Label>
            <Input
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              dir="ltr"
              inputSize="dashboard"
              radius="sm"
              maxLength={50}
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t("payment_ref")}</Label>
            <Input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              dir="ltr"
              inputSize="dashboard"
              radius="sm"
              maxLength={255}
              placeholder={t("payment_ref_placeholder")}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={markPaid.isPending || !method.trim()}
            onClick={() =>
              markPaid.run(
                { id: order.id, paymentMethod: method.trim(), paymentRef: reference.trim() || undefined },
                { onSuccess: () => setOpen(false) },
              )
            }
          >
            {markPaid.isPending && <Loader2 className="size-4 animate-spin" />}
            {t("confirm_paid")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Actions({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const actions = useOrderActions();
  const id = { id: order.id };
  const confirm = (key: "cancel" | "refund", icon: React.ReactNode, run: () => void, pending: boolean) => (
    <ConfirmActionAlert
      title={t(`${key}_title`, { number: order.number })}
      description={t(`${key}_description`)}
      confirmLabel={t(key)}
      cancelLabel={t("close")}
      onConfirm={run}
      isPending={pending}
    >
      <Button variant="outline" size="lg" className="rounded-lg" disabled={pending}>
        {icon}
        {t(key)}
      </Button>
    </ConfirmActionAlert>
  );

  return (
    <div className="flex flex-wrap gap-2">
      {order.status === "PENDING_PAYMENT" ? <MarkPaidDialog order={order} /> : null}
      {order.status === "PAID" ? (
        <Button
          size="lg"
          className="rounded-lg"
          disabled={actions.fulfill.isPending}
          onClick={() => actions.fulfill.run(id)}
        >
          <Send className="size-4" />
          {t("send_now")}
        </Button>
      ) : null}
      {order.status === "PROCESSING" ? (
        <Button
          variant="outline"
          size="lg"
          className="rounded-lg"
          disabled={actions.refresh.isPending}
          onClick={() => actions.refresh.run(id)}
        >
          <RefreshCw className="size-4" />
          {t("check_now")}
        </Button>
      ) : null}
      {order.status === "FAILED" ? (
        <Button
          size="lg"
          className="rounded-lg"
          disabled={actions.retry.isPending}
          onClick={() => actions.retry.run(id)}
        >
          <RotateCcw className="size-4" />
          {t("retry")}
        </Button>
      ) : null}
      {["PENDING_PAYMENT", "PAID", "FAILED"].includes(order.status) || order.waitingFor === "NEW_INVITE"
        ? confirm(
            "cancel",
            <Ban className="size-4" />,
            () => actions.cancel.run(id),
            actions.cancel.isPending,
          )
        : null}
      {order.paidAt && ["FAILED", "CANCELED", "COMPLETED"].includes(order.status)
        ? confirm(
            "refund",
            <Undo2 className="size-4" />,
            () => actions.refund.run(id),
            actions.refund.isPending,
          )
        : null}
    </div>
  );
}

// ── Header: product, status, total and progress ─────────────────────────

const ENDED: Partial<Record<OrderStatus, true>> = { FAILED: true, CANCELED: true, REFUNDED: true };

function Progress({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const date = dateOf(useFormatter());
  const sentAt = order.attempts[0]?.createdAt ?? null;
  const reached = {
    PENDING_PAYMENT: 0,
    PAID: 1,
    PROCESSING: 2,
    COMPLETED: 3,
    FAILED: order.attempts.length > 0 ? 2 : order.paidAt ? 1 : 0,
    CANCELED: order.paidAt ? 1 : 0,
    REFUNDED: order.completedAt ? 3 : order.attempts.length > 0 ? 2 : 1,
  }[order.status];
  const ended = ENDED[order.status];

  const steps = [
    { label: t("step_placed"), at: order.createdAt, icon: ClipboardList },
    { label: t("step_paid"), at: order.paidAt, icon: CreditCard },
    { label: t("step_sent"), at: sentAt, icon: Truck },
    { label: t("step_delivered"), at: order.completedAt, icon: PackageCheck },
  ];

  return (
    <ol className="grid grid-cols-2 gap-y-4 sm:grid-cols-4">
      {steps.map((step, i) => {
        const done = i <= reached;
        const current = i === reached && !ended && order.status !== "COMPLETED";
        const Icon = done ? Check : step.icon;
        return (
          <li key={step.label} className="relative flex flex-col items-center gap-2 text-center">
            {i > 0 && (
              <span
                className={cn(
                  "absolute top-4 hidden h-0.5 w-full -translate-y-1/2 sm:block ltr:right-1/2 rtl:left-1/2",
                  i <= reached ? "bg-brand-primary" : "bg-border-default",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-8 items-center justify-center rounded-full ring-4 ring-surface-raised",
                done ? "bg-brand-primary text-white" : "bg-surface-neutral text-weaker",
                current && "animate-pulse",
              )}
            >
              <Icon className="size-4" />
            </span>
            <span className={cn("text-xs font-semibold", done ? "text-strong" : "text-weaker")}>
              {step.label}
            </span>
            <span className="text-[11px] text-weaker">{done ? (date(step.at) ?? "") : ""}</span>
          </li>
        );
      })}
      {ended && (
        <li className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-red-weakest py-2 text-sm font-semibold text-red sm:col-span-4">
          <X className="size-4" />
          {t(`ended.${order.status}`)}
        </li>
      )}
    </ol>
  );
}

function Hero({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const locale = useLocale();
  const format = useFormatter();
  const money = moneyOf(format);
  const live = order.status === "PAID" || order.status === "PROCESSING";
  const KindIcon = { TOPUP: Zap, GIFT_CARD: Gift, STEAM_GAME: Gamepad2 }[order.kind];

  return (
    <div className="space-y-6 rounded-2xl bg-surface-raised p-5">
      <div className="flex flex-wrap items-start gap-4">
        <div className="relative size-18 shrink-0 overflow-hidden rounded-xl bg-surface-neutral">
          {order.productImageUrl ? (
            <Image
              src={order.productImageUrl}
              alt=""
              fill
              sizes="72px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <KindIcon className="absolute inset-0 m-auto size-7 text-weaker" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-strong">
              {locale === "ar" ? order.productNameAr : order.productNameEn}
            </h1>
            <OrderStatusBadge status={order.status} />
            <OrderKindBadge order={order} />
            {order.isTest && (
              <span className="flex items-center gap-1 rounded-full bg-warning-weakest px-2.5 py-0.5 text-xs font-semibold text-warning">
                <FlaskConical className="size-3.5" />
                {t("test_order")}
              </span>
            )}
          </div>
          <p className="text-sm text-weak">
            {locale === "ar" ? order.packageNameAr : order.packageNameEn}
            {order.quantity > 1 ? ` × ${order.quantity}` : ""}
            <span className="text-weaker"> · {order.regionCode}</span>
          </p>
          {order.deliverTimes > 1 && (
            <p className="text-sm font-semibold text-brand-primary">{t("double")}</p>
          )}
          {order.loginTopup && live && <p className="text-xs text-warning">{t("login_topup_hint")}</p>}
          {live && (
            <p className="flex items-center gap-1.5 text-xs text-brand-primary">
              <Loader2 className="size-3.5 animate-spin" />
              {t("live")}
            </p>
          )}
        </div>

        <div className="text-end">
          <p className="text-xs text-weaker" dir="ltr">
            #{order.number}
          </p>
          <p className="text-2xl font-extrabold tabular-nums text-strong" dir="ltr">
            {money(order.totalPrice, order.currency)}
          </p>
          {order.quantity > 1 && (
            <p className="text-xs text-weaker" dir="ltr">
              {order.quantity} × {money(order.unitPrice, order.currency)}
            </p>
          )}
          {order.discountKind && Number(order.discountAmount) > 0 && (
            <p className="text-xs font-semibold text-success">
              {t(`discount.${order.discountKind}`, { code: order.couponCode ?? "" })}{" "}
              <span dir="ltr">−{money(order.discountAmount, order.currency)}</span>
            </p>
          )}
        </div>
      </div>

      <Progress order={order} />
    </div>
  );
}

// ── Money tiles ─────────────────────────────────────────────────────────

function Tile({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: typeof Wallet;
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone?: "good" | "bad";
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-surface-raised p-4">
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          tone === "good"
            ? "bg-success-weakest text-success"
            : tone === "bad"
              ? "bg-red-weakest text-red"
              : "bg-brand-primary-weakest text-brand-primary",
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-weaker">{label}</p>
        <p
          dir="ltr"
          className={cn(
            "truncate text-lg font-bold tabular-nums",
            tone === "good" ? "text-success" : tone === "bad" ? "text-red" : "text-strong",
          )}
        >
          {value}
        </p>
        {sub && <p className="truncate text-xs text-weaker">{sub}</p>}
      </div>
    </div>
  );
}

function MoneyTiles({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const money = moneyOf(useFormatter());
  const deliveredBy = order.attempts.find((a) => a.status === "COMPLETED")?.provider.name;
  const working = order.attempts.find((a) => a.status === "PROCESSING" || a.status === "UNKNOWN")?.provider
    .name;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Tile
        icon={Wallet}
        label={t("paid_by_customer")}
        value={money(order.totalPrice, order.currency)}
        sub={order.paidAt ? t("paid") : t("not_paid")}
      />
      <Tile
        icon={CircleDollarSign}
        label={t("cost")}
        value={order.cost !== null ? money(order.cost, order.currency) : "—"}
        sub={order.costUsd ? `≈ ${money(order.costUsd, "USD")}` : t("cost_after_delivery")}
      />
      <Tile
        icon={TrendingUp}
        label={t("profit")}
        value={order.profit !== null ? money(order.profit, order.currency) : "—"}
        sub={order.marginPct !== null ? t("margin", { pct: order.marginPct }) : undefined}
        tone={order.profit === null ? undefined : order.profit >= 0 ? "good" : "bad"}
      />
      <Tile
        icon={Truck}
        label={t("provider")}
        value={<span dir="auto">{deliveredBy ?? working ?? "—"}</span>}
        sub={t("attempt_count", { count: order.attempts.length })}
      />
    </div>
  );
}

// ── Delivery ────────────────────────────────────────────────────────────

function Codes({ codes }: { codes: string[] }) {
  const t = useTranslations("Orders");
  const [shown, setShown] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-strong">{t("delivered_codes", { count: codes.length })}</p>
        <Button variant="ghost" size="sm" className="rounded-lg" onClick={() => setShown((v) => !v)}>
          {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          {shown ? t("hide_codes") : t("show_codes")}
        </Button>
      </div>
      {codes.map((code, i) => (
        <div
          key={`${i}-${code.length}`}
          className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border-default bg-surface-neutral px-4 py-3"
        >
          <code dir="ltr" className="font-mono text-base font-semibold tracking-wider break-all text-strong">
            {shown ? code : "•".repeat(Math.min(code.length, 20))}
          </code>
          <CopyButton value={code} ariaLabel={t("copy_code")} title={t("copy_code")} />
        </div>
      ))}
    </div>
  );
}

function Delivery({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const locale = useLocale();
  const fields = Object.entries(order.fields) as [OrderFieldKind, string][];
  const countryName = (code: string) =>
    `${new Intl.DisplayNames(locale, { type: "region" }).of(code) ?? code} (${code})`;
  const done = order.status === "COMPLETED" || (order.status === "REFUNDED" && order.completedAt);

  return (
    <SectionCard
      title={
        {
          TOPUP: t("delivery_topup"),
          GIFT_CARD: t("delivery_gift_card"),
          STEAM_GAME: t("delivery_steam_game"),
        }[order.kind]
      }
    >
      <div className="space-y-4">
        {/* Where it goes */}
        {fields.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(([kind, value]) => (
              <div key={kind} className="rounded-xl bg-surface-neutral px-4 py-3">
                <p className="text-xs text-weaker">{t(`field.${kind}`)}</p>
                <div className="flex items-center justify-between gap-2">
                  <span
                    dir={kind === "STEAM_COUNTRY" ? undefined : "ltr"}
                    className={cn(
                      "truncate text-base font-semibold text-strong",
                      kind !== "STEAM_COUNTRY" && "font-mono",
                    )}
                  >
                    {kind === "STEAM_COUNTRY" ? countryName(value) : value}
                  </span>
                  <CopyButton value={value} />
                </div>
              </div>
            ))}
            {order.playerName && (
              <div className="rounded-xl bg-surface-neutral px-4 py-3">
                <p className="text-xs text-weaker">{t("player_name")}</p>
                <p className="truncate text-base font-semibold text-strong">{order.playerName}</p>
              </div>
            )}
          </div>
        )}

        {/* What happened */}
        {order.kind !== "GIFT_CARD" ? (
          <div
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold",
              done ? "bg-success-weakest text-success" : "bg-surface-neutral text-weak",
            )}
          >
            {done ? <PackageCheck className="size-5" /> : <Truck className="size-5" />}
            {order.kind === "STEAM_GAME"
              ? t(
                  done
                    ? "steam_done"
                    : order.waitingFor
                      ? `steam_waiting.${order.waitingFor}`
                      : "steam_sending",
                )
              : done
                ? t("topup_done")
                : t("topup_waiting")}
          </div>
        ) : order.codes.length > 0 ? (
          <Codes codes={order.codes} />
        ) : (
          <div className="flex items-center gap-3 rounded-xl bg-surface-neutral px-4 py-3 text-sm text-weak">
            <Gift className="size-5" />
            {t("codes_waiting")}
          </div>
        )}
      </div>
    </SectionCard>
  );
}

// ── Provider orders ─────────────────────────────────────────────────────

function Attempt({ order, attempt: a }: { order: OrderDetails; attempt: OrderAttempt }) {
  const t = useTranslations("Orders");
  const format = useFormatter();
  const { attemptFailed } = useOrderActions();
  const [open, setOpen] = useState(false);
  const running = a.status === "UNKNOWN" || a.status === "PROCESSING";

  return (
    <li className="rounded-xl border border-border-default p-4">
      <div className="flex flex-wrap items-center gap-3">
        <ProviderAvatar name={a.provider.name} className="size-9 text-sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-strong">{a.provider.name}</span>
            <AttemptStatusBadge status={a.status} />
          </div>
          <p dir="auto" className="truncate text-xs text-weaker">
            {a.itemName}
            {a.quantity > 1 ? ` × ${a.quantity}` : ""}
          </p>
        </div>
        <div className="text-end">
          <p dir="ltr" className="text-sm font-semibold tabular-nums text-strong">
            {a.price
              ? `${Number(a.price).toLocaleString("en", { maximumFractionDigits: 4 })} ${a.currency ?? ""}`
              : "—"}
          </p>
          <p className="text-[11px] text-weaker">
            {format.dateTime(new Date(a.createdAt), { timeStyle: "medium" })}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-md"
          className="rounded-lg"
          aria-label={t("details")}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
        </Button>
      </div>

      {a.error && <p className="mt-3 rounded-lg bg-red-weakest px-3 py-2 text-xs text-red">{a.error}</p>}
      {a.status === "UNKNOWN" && <p className="mt-3 text-xs text-warning">{t("unknown_hint")}</p>}

      {open && (
        <dl
          dir="ltr"
          className="mt-3 grid gap-x-6 gap-y-1 rounded-lg bg-surface-neutral p-3 font-mono text-xs text-weak sm:grid-cols-2"
        >
          <div>
            <dt className="inline text-weaker">SKU </dt>
            <dd className="inline">{a.providerSku}</dd>
          </div>
          <div>
            <dt className="inline text-weaker">TX </dt>
            <dd className="inline">{a.transactionId}</dd>
          </div>
          <div>
            <dt className="inline text-weaker">ID </dt>
            <dd className="inline">{a.providerOrderId ?? "—"}</dd>
          </div>
          <div>
            <dt className="inline text-weaker">Checked </dt>
            <dd className="inline">
              {a.checkedAt ? format.dateTime(new Date(a.checkedAt), { timeStyle: "medium" }) : "—"}
            </dd>
          </div>
        </dl>
      )}

      {running && (
        <div className="mt-3 flex justify-end">
          <ConfirmActionAlert
            title={t("attempt_failed_title")}
            description={t("attempt_failed_description", { provider: a.provider.name })}
            confirmLabel={t("attempt_failed_confirm")}
            cancelLabel={t("close")}
            onConfirm={() => attemptFailed.run({ id: order.id, attemptId: a.id })}
            isPending={attemptFailed.isPending}
          >
            <Button variant="ghost" size="sm" className="rounded-lg text-red">
              {t("attempt_failed_button")}
            </Button>
          </ConfirmActionAlert>
        </div>
      )}
    </li>
  );
}

function Attempts({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  return (
    <SectionCard title={t("attempts")}>
      {order.attempts.length === 0 ? (
        <p className="py-6 text-center text-sm text-weaker">{t("no_attempts")}</p>
      ) : (
        <ol className="space-y-3">
          {order.attempts.map((a) => (
            <Attempt key={a.id} order={order} attempt={a} />
          ))}
        </ol>
      )}
    </SectionCard>
  );
}

// ── Side column ─────────────────────────────────────────────────────────

function Customer({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const locale = useLocale();
  const name = order.user.name || t("no_name");
  return (
    <SectionCard title={t("customer")}>
      <div className="mb-2 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-brand-primary-weakest text-brand-primary">
          <UserRound className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-strong">{name}</p>
          <p dir="ltr" className="truncate text-xs text-weaker">
            {order.user.email}
          </p>
        </div>
      </div>
      <Row label={t("phone")}>
        <span dir="ltr">{order.user.phone ?? "—"}</span>
      </Row>
      <Row label={t("zone")}>{locale === "ar" ? order.zone.nameAr : order.zone.nameEn}</Row>
      <div className="flex flex-wrap gap-2 pt-3">
        <Button variant="outline" size="sm" className="rounded-lg" asChild>
          <Link href={`/orders?search=${encodeURIComponent(order.user.email)}`}>{t("customer_orders")}</Link>
        </Button>
        <Button variant="ghost" size="sm" className="rounded-lg" asChild>
          <Link href={`/customers/add-edit-customer/${order.user.id}`}>{t("customer_profile")}</Link>
        </Button>
      </div>
    </SectionCard>
  );
}

function Payment({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const format = useFormatter();
  const date = dateOf(format);
  const money = moneyOf(format);
  return (
    <SectionCard title={t("payment")}>
      <Row label={t("placed_at")}>{date(order.createdAt)}</Row>
      <Row label={t("paid_at")}>{date(order.paidAt) ?? "—"}</Row>
      <Row label={t("payment_method")}>{order.paymentMethod ?? "—"}</Row>
      <Row label={t("payment_ref")}>
        <span dir="ltr" className="break-all">
          {order.paymentRef ?? "—"}
        </span>
      </Row>
      {order.paymentInvoiceId && (
        <>
          <Row label={t("payment_invoice")}>
            <span dir="ltr" className="break-all">
              {order.paymentInvoiceId}
            </span>
          </Row>
          {order.paymentAmount && (
            <Row label={t("payment_amount")}>{money(order.paymentAmount, order.currency)}</Row>
          )}
          {order.status === "PENDING_PAYMENT" && order.paymentUrl && (
            <Row label={t("payment_link")}>
              <a
                href={order.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-primary underline"
              >
                {t("open_payment_link")}
              </a>
            </Row>
          )}
          {!order.paidAt && <Row label={t("payment_checked_at")}>{date(order.paymentCheckedAt) ?? "—"}</Row>}
        </>
      )}
      {order.paymentIssue ? (
        <p dir="ltr" className="mt-2 rounded-xl bg-warning-weakest p-3 text-sm text-warning">
          {order.paymentIssue}
        </p>
      ) : null}
      {order.payments.length ? <CardPayments payments={order.payments} /> : null}
    </SectionCard>
  );
}

/** Its Just2Pay pages: what each one was told, and a way to ask again */
function CardPayments({ payments }: { payments: CardPayment[] }) {
  const t = useTranslations("Payments");
  const format = useFormatter();
  const date = dateOf(format);
  return (
    <div className="mt-3 space-y-3">
      <h3 className="text-sm font-semibold text-strong">{t("card_payments")}</h3>
      {payments.map((p) => (
        <div key={p.id} className="rounded-xl bg-surface-neutral p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex flex-wrap items-center gap-2">
              <PaymentStatusBadge status={p.status} />
              {p.sandbox ? <span className="text-xs text-warning">{t("sandbox")}</span> : null}
            </span>
            <CheckPaymentButton payment={p} />
          </div>
          <div className="mt-1">
            <Row label={t("amount")}>{moneyOf(format)(p.amount, p.currency)}</Row>
            <Row label={t("date")}>{date(p.createdAt)}</Row>
            <Row label={t("checked_at")}>{date(p.checkedAt) ?? "—"}</Row>
            <Row label={t("reference")}>
              <span dir="ltr" className="break-all">
                {p.merchantReference}
              </span>
            </Row>
            {p.paymentId ? (
              <Row label={t("payment_id")}>
                <span dir="ltr" className="break-all">
                  {p.paymentId}
                </span>
              </Row>
            ) : null}
            {p.reason ? (
              <Row label={t("reason")}>
                <span dir="ltr">{p.reason}</span>
              </Row>
            ) : null}
          </div>
          {p.issue ? (
            <p dir="ltr" className="pt-1 text-xs text-error">
              {p.issue}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Note({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const { note } = useOrderActions();
  const [value, setValue] = useState(order.adminNote ?? "");

  return (
    <SectionCard title={t("admin_note")}>
      <div className="space-y-2">
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          textareaSize="dashboard"
          className="min-h-24"
          maxLength={1000}
          placeholder={t("admin_note_placeholder")}
        />
        <Button
          size="sm"
          className="rounded-lg"
          disabled={note.isPending || value === (order.adminNote ?? "")}
          onClick={() => note.run({ id: order.id, note: value })}
        >
          {t("save_note")}
        </Button>
      </div>
    </SectionCard>
  );
}

export default function OrderDetailsView({ order }: { order: OrderDetails }) {
  const t = useTranslations("Orders");
  const router = useRouter();
  const live = order.status === "PAID" || order.status === "PROCESSING";

  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => router.refresh(), LIVE_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [live, router]);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: t("title"), href: `/orders` }, { label: `#${order.number}` }]}
        action={<Actions order={order} />}
      />

      <Hero order={order} />

      {order.failureReason && (
        <div className="rounded-2xl bg-red-weakest p-4 text-sm text-red">
          <span className="font-semibold">{t("failure")}: </span>
          {order.failureReason}
        </div>
      )}

      <MoneyTiles order={order} />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Delivery order={order} />
          <Attempts order={order} />
        </div>
        <div className="space-y-6">
          <Customer order={order} />
          <Payment order={order} />
          <Note key={order.adminNote ?? ""} order={order} />
        </div>
      </div>
    </div>
  );
}
