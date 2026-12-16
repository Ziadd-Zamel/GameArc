"use client"

import * as React from "react"
import { useLocale, useTranslations } from "next-intl"

import CatalogueState from "@/components/features/catalogue/catalogue-state"
import { Amount } from "@/components/features/catalogue/price"
import { CopyInput } from "@/components/features/order/copy-input"
import { OrderStatusBadge } from "@/components/features/order/order-status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCancelOrder, useErrorMessage, useErrorToast, useMyOrder, usePayOrder, useSession } from "@/hooks"
import { isServiceError } from "@/lib/errors/service-error"
import { Link } from "@/i18n/navigation"
import { clearDraft } from "@/lib/purchase/draft"
import { toMoney } from "@/lib/utils/localize"

/*
 * /orders/:id: one of my orders, where Cashly sends the customer back after paying. It checks again every few seconds
 * while the order still moves (waiting for payment, paid, in progress). Shows the status and what it means, what was
 * bought and for whom, gift codes once delivered (copy buttons), and while unpaid: finish paying or cancel.
 * Signed out: a link to log in and come back. Someone else's order answers 404, shown as "not found".
 */
const card = "rounded-[20px] bg-surface p-[clamp(16px,2.4vw,22px)] shadow-sm"

const dateText = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso))

export default function OrderView({ id }: { id: string }) {
  // Translation
  const t = useTranslations("Store.order")
  const tp = useTranslations("Store.product")
  const locale = useLocale()

  // The order (kept fresh while it moves)
  const session = useSession()
  const order = useMyOrder(session.data ? id : null, { poll: true })
  const pay = usePayOrder()
  const cancel = useCancelOrder()
  const { message } = useErrorMessage(order.error)
  const action = useErrorMessage(pay.error ?? cancel.error)
  // Paying or cancelling: the API's answer is a toast, never a box in the page
  useErrorToast(pay.error ?? cancel.error, action.message)

  // Arrived from checkout: the saved choice has done its job
  React.useEffect(() => clearDraft(), [])

  const shell = (children: React.ReactNode) => (
    <div className="flex w-full flex-1 flex-col bg-page">
      <div className="container-page mx-auto flex w-full max-w-[760px] flex-col gap-4 py-6 lg:py-10">{children}</div>
    </div>
  )

  if (session.isPending || (session.data && order.isPending)) {
    return shell(
      <>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-28 rounded-[20px]" />
        <Skeleton className="h-56 rounded-[20px]" />
      </>
    )
  }

  if (!session.data) {
    return shell(
      <CatalogueState
        illustration="search"
        title={t("login")}
        description={t("notFoundText")}
        action={
          <Link href={`/login?next=${encodeURIComponent(`/orders/${id}`)}`} className={buttonVariants()}>
            {t("login")}
          </Link>
        }
      />
    )
  }

  // Not this customer's order (or gone): believe that answer even if an older copy is still cached
  const missing = isServiceError(order.error) && ["not_found", "validation", "unauthorized"].includes(order.error.kind)
  if (!order.data || missing) {
    return shell(
      <CatalogueState
        illustration={missing ? "search" : "connection"}
        title={missing ? t("notFound") : t("errorTitle")}
        description={missing ? t("notFoundText") : (message ?? "")}
        action={
          <Link href="/account" className={buttonVariants({ variant: "outline" })}>
            {t("myOrders")}
          </Link>
        }
      />
    )
  }

  const o = order.data
  const total = toMoney(o.totalPrice) ?? 0
  const unpaid = o.status === "PENDING_PAYMENT"
  const rows: { key: string; value: React.ReactNode }[] = [
    { key: t("product"), value: <span dir="auto">{o.productName}</span> },
    { key: t("pkg"), value: <span dir="auto">{o.packageName}</span> },
    { key: t("quantity"), value: <bdi dir="ltr">{o.quantity}</bdi> },
    ...Object.entries(o.fields)
      .filter(([, v]) => v)
      .map(([k, v]) => ({ key: tp(`fields.${k as CheckoutFieldKind}`), value: <bdi dir="ltr">{v}</bdi> })),
    ...(o.playerName ? [{ key: t("player"), value: <bdi dir="auto">{o.playerName}</bdi> }] : []),
    { key: t("date"), value: dateText(o.createdAt, locale) },
  ]

  return shell(
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[24px] font-extrabold text-fg-strong lg:text-[30px]">{t("title", { n: o.number })}</h1>
        <OrderStatusBadge status={o.status} size="md" />
      </div>

      <section aria-live="polite" className={card}>
        <p className="text-[15px] leading-7 text-fg-body">{t(`statusText.${o.status}`)}</p>
        {unpaid ? (
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Button onClick={() => pay.mutate(o.id)} loading={pay.isPending || pay.isSuccess}>
              {t("pay")}
            </Button>
            <Button variant="outline" onClick={() => cancel.mutate(o.id)} loading={cancel.isPending}>
              {t("cancel")}
            </Button>
          </div>
        ) : null}
        {o.status === "FAILED" ? (
          <Link href="/contact" className={buttonVariants({ variant: "outline", className: "mt-4" })}>
            {t("support")}
          </Link>
        ) : null}
      </section>

      {o.codes.length ? (
        <section aria-labelledby="order-codes" className={card}>
          <h2 id="order-codes" className="mb-3 font-heading text-[18px] font-bold text-fg-strong">
            {t("codes")}
          </h2>
          <div className="flex flex-col gap-2.5">
            {o.codes.map((code, i) => (
              <CopyInput key={i} value={code} aria-label={`${t("codes")} ${i + 1}`} texts={{ copy: t("copy"), copied: t("copied") }} />
            ))}
          </div>
          <p className="mt-3 text-[13px] text-fg-muted">{t("codesNote")}</p>
        </section>
      ) : null}

      <section className={card}>
        <dl className="flex flex-col gap-2.5 text-[14px]">
          {rows.map((r) => (
            <div key={r.key} className="flex justify-between gap-4">
              <dt className="text-fg-muted">{r.key}</dt>
              <dd className="text-end font-bold text-fg-strong">{r.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3.5 flex items-baseline justify-between gap-3 border-t border-divider pt-3.5 font-bold text-fg-strong">
          <span>{t("total")}</span>
          <Amount value={total} size="xl" />
        </div>
      </section>

      <Link href="/account" className="self-start text-[14px] font-bold text-accent-text hover:underline">
        {t("myOrders")}
      </Link>
    </>
  )
}
