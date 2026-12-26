"use client";

import * as React from "react";
import { CreditCardIcon, KeyRoundIcon, RotateCcwIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { Amount } from "@/components/features/catalogue/price";
import { OrderStatusBadge } from "@/components/features/order/order-status-badge";
import { OrderThumb } from "@/components/features/order/order-thumb";
import { OrderTypeTag } from "@/components/features/order/order-type-tag";
import { Button, buttonVariants } from "@/components/ui/button";
import { Chip, ChipGroup } from "@/components/ui/chip";
import { useErrorMessage, useErrorToast, useMyOrders } from "@/hooks";
import { Link, useRouter } from "@/i18n/navigation";
import { buyAgain, continueOrder } from "@/lib/purchase/draft";
import { toMoney } from "@/lib/utils/localize";

/*
 * My orders (GET /orders/me, 10 to a page, ?status= from the address): a heading, status chips, then the same card per
 * order on every device (two side by side when the list has room): product type and status, artwork with name, package
 * and total, then number, date and what opening it does. An unpaid order opens the checkout; every other order opens
 * /orders/:id (its status and codes); a delivered one can be bought again from here, package and account filled in.
 */
export const FILTERS = ["all", "PENDING_PAYMENT", "PROCESSING", "COMPLETED", "CANCELED"] as const;
export type Filter = (typeof FILTERS)[number];
const LIMIT = 10;

const dateText = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { dateStyle: "medium" }).format(
    new Date(iso),
  );

export default function OrdersSection({ status }: { status: Filter }) {
  const t = useTranslations("Store.account.orders");
  const router = useRouter();

  return (
    <section aria-labelledby="orders-title" className="@container flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="orders-title" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
          {t("title")}
        </h2>
        <p className="text-[14px] leading-6 text-fg-muted">{t("subtitle")}</p>
      </div>

      <ChipGroup label={t("filter")} scroll>
        {FILTERS.map((f) => (
          <Chip
            key={f}
            pressed={status === f}
            onPressedChange={() =>
              router.replace(f === "all" ? "/account" : `/account?status=${f}`, { scroll: false })
            }
          >
            {t(`filters.${f}`)}
          </Chip>
        ))}
      </ChipGroup>

      <OrderList status={status} />
    </section>
  );
}

function OrderList({ status }: { status: Filter }) {
  const t = useTranslations("Store.account.orders");
  const [page, setPage] = React.useState(1);
  // Another filter starts from its first page
  const [shown, setShown] = React.useState(status);
  if (shown !== status) {
    setShown(status);
    setPage(1);
  }
  const orders = useMyOrders({ page, limit: LIMIT, ...(status === "all" ? {} : { status }) });
  const { message } = useErrorMessage(orders.error);
  useErrorToast(orders.error, message);

  if (orders.isPending) return <div aria-busy className="min-h-[50vh]" />;

  if (!orders.data)
    return (
      <Button variant="outline" onClick={() => orders.refetch()}>
        {t("retry")}
      </Button>
    );

  const { data, meta } = orders.data;
  if (!data.length)
    return status === "all" ? (
      <CatalogueState
        illustration="products"
        title={t("empty")}
        description={t("emptyText")}
        action={
          <Link href="/shop" className={buttonVariants()}>
            {t("browse")}
          </Link>
        }
      />
    ) : (
      <CatalogueState
        illustration="search"
        title={t("emptyFiltered")}
        description={t("emptyFilteredText")}
        action={
          <Link href="/account" scroll={false} className={buttonVariants({ variant: "outline" })}>
            {t("showAll")}
          </Link>
        }
      />
    );

  return (
    <div className="flex flex-col gap-4">
      <ul aria-label={t("list")} className="grid gap-3 @2xl:grid-cols-2">
        {data.map((o) => (
          <li key={o.id} className="min-w-0 only:col-span-full">
            <OrderCard order={o} />
          </li>
        ))}
      </ul>
      {meta.totalPages > 1 ? (
        <nav className="flex items-center justify-between gap-3 text-[14px]">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            {t("previous")}
          </Button>
          <span className="text-fg-muted tabular-nums">{t("page", { n: page, total: meta.totalPages })}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            {t("next")}
          </Button>
        </nav>
      ) : null}
    </div>
  );
}

function OrderCard({ order: o }: { order: MyOrder }) {
  const t = useTranslations("Store.account.orders");
  const locale = useLocale();
  // Unpaid: it continues in the checkout (unless its product is gone)
  const unpaid = continueOrder(o);
  const again = o.status === "COMPLETED" && o.kind !== "STEAM_GAME" ? buyAgain(o) : null;
  const codesReady = o.status === "COMPLETED" && o.codes.length > 0;

  return (
    <div className="flex h-full flex-col rounded-[20px] bg-surface shadow-sm transition-shadow duration-(--duration-base) hover:shadow-md">
      <Link
        href={unpaid?.href ?? `/orders/${o.id}`}
        onClick={unpaid?.save}
        className="flex flex-1 flex-col gap-3 rounded-[20px] p-3.5 no-underline outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <div className="flex items-center justify-between gap-2">
          <OrderTypeTag order={o} />
          <OrderStatusBadge status={o.status} refused={o.paymentFailed} waitingFor={o.waitingFor} size="sm" />
        </div>

        <div className="flex items-center gap-3">
          {o.productImageUrl ? <OrderThumb src={o.productImageUrl} gift={o.kind !== "TOPUP"} /> : null}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <strong className="line-clamp-2 text-[16px] leading-6 text-fg-strong">
              <bdi>{o.productName}</bdi>
            </strong>
            <span className="line-clamp-2 text-[14px] leading-5 text-fg-body">
              <bdi>{o.packageName}</bdi>
              {o.quantity > 1 ? (
                <>
                  {" "}
                  <bdi dir="ltr">× {o.quantity}</bdi>
                </>
              ) : null}
            </span>
          </div>
          <Amount value={toMoney(o.totalPrice) ?? 0} size="md" className="flex-none" />
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-divider pt-3">
          <span className="flex items-center gap-2 text-[13px] text-fg-muted tabular-nums">
            <bdi dir="ltr" className="font-bold">
              #{o.number}
            </bdi>
            <span aria-hidden className="size-[3px] rounded-full bg-current opacity-50" />
            <span>{dateText(o.createdAt, locale)}</span>
          </span>
          {/* The whole card is the link: this only says what opening it does */}
          <span
            className={buttonVariants({
              variant: unpaid ? "default" : codesReady ? "secondary" : "outline",
              size: "sm",
              className: "flex-none",
            })}
          >
            {unpaid ? <CreditCardIcon aria-hidden /> : codesReady ? <KeyRoundIcon aria-hidden /> : null}
            {t(unpaid ? "payNow" : codesReady ? "codesReady" : "view")}
          </span>
        </div>
      </Link>
      {again ? (
        <Link
          href={again.href}
          onClick={again.save}
          className={buttonVariants({ variant: "ghost", size: "sm", className: "mx-3.5 mb-3.5" })}
        >
          <RotateCcwIcon aria-hidden />
          {t("buyAgain")}
        </Link>
      ) : null}
    </div>
  );
}
