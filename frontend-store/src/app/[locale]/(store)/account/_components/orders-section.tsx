"use client";

import * as React from "react";
import { ChevronLeftIcon, CreditCardIcon, KeyRoundIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { Amount } from "@/components/features/catalogue/price";
import { OrderStatusBadge } from "@/components/features/order/order-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Chip, ChipGroup } from "@/components/ui/chip";
import { Skeleton } from "@/components/ui/skeleton";
import { useErrorMessage, useErrorToast, useMyOrders } from "@/hooks";
import { Link, useRouter } from "@/i18n/navigation";
import { toMoney } from "@/lib/utils/localize";

/*
 * My orders (GET /orders/me, 10 to a page, ?status= from the address): a heading, status chips, then one card per
 * order: artwork, number and status, product and package, date and total. An order awaiting payment ends in a
 * "Complete payment" strip, a delivered gift card in "Codes ready"; the whole card opens /orders/:id (pay, codes).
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
    <section aria-labelledby="orders-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="orders-title" className="font-heading text-[20px] font-bold text-fg-strong sm:text-[22px]">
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
  const orders = useMyOrders({ page, limit: LIMIT, ...(status === "all" ? {} : { status }) });
  const { message } = useErrorMessage(orders.error);
  useErrorToast(orders.error, message);

  if (orders.isPending)
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[104px] rounded-[18px]" />
        ))}
      </div>
    );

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
      <ul aria-label={t("list")} className="grid gap-3 xl:grid-cols-2">
        {data.map((o) => (
          <li key={o.id} className="min-w-0">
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
  const awaiting = o.status === "PENDING_PAYMENT";
  const codesReady = o.status === "COMPLETED" && o.codes.length > 0;
  const strip = awaiting
    ? { text: t("payNow"), icon: <CreditCardIcon aria-hidden />, look: "bg-warning-subtle text-warning-text" }
    : codesReady
      ? {
          text: t("codesReady"),
          icon: <KeyRoundIcon aria-hidden />,
          look: "bg-success-subtle text-success-text",
        }
      : null;

  return (
    <Link
      href={`/orders/${o.id}`}
      className="group/order flex h-full flex-col overflow-hidden rounded-[18px] bg-surface no-underline shadow-[inset_0_0_0_1px_var(--card-edge)] outline-none transition-[box-shadow,translate] duration-(--duration-base) hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--border-control),0_12px_28px_-12px_rgb(11_31_61/0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:hover:translate-y-0"
    >
      <div className="flex flex-1 items-start gap-3.5 p-3.5 sm:p-4">
        <span className="grid size-14 flex-none place-items-center overflow-hidden rounded-[14px] bg-hover sm:size-16">
          {o.productImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- small thumbnail from the image host, shown whole
            <img src={o.productImageUrl} alt="" width={64} height={64} className="size-full object-contain" />
          ) : null}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <bdi dir="ltr" className="text-[13px] font-semibold text-fg-muted tabular-nums">
              #{o.number}
            </bdi>
            <OrderStatusBadge status={o.status} size="sm" />
          </div>
          <strong dir="auto" className="truncate text-[15px] leading-snug text-fg-strong sm:text-[16px]">
            {o.productName}
          </strong>
          <span dir="auto" className="truncate text-[13px] text-fg-body">
            {o.packageName}
            {o.quantity > 1 ? (
              <>
                {" "}
                <bdi dir="ltr">× {o.quantity}</bdi>
              </>
            ) : null}
          </span>
          <div className="flex items-end justify-between gap-2 pt-1">
            <span className="text-[12px] text-fg-muted">{dateText(o.createdAt, locale)}</span>
            <Amount value={toMoney(o.totalPrice) ?? 0} size="sm" />
          </div>
        </div>
      </div>
      {strip ? (
        <span
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-[14px] font-bold [&_svg]:size-4 [&_svg]:flex-none",
            strip.look,
          )}
        >
          {strip.icon}
          <span className="flex-1">{strip.text}</span>
          <ChevronLeftIcon
            aria-hidden
            className="transition-transform group-hover/order:-translate-x-0.5 ltr:rotate-180 ltr:group-hover/order:translate-x-0.5"
          />
        </span>
      ) : null}
    </Link>
  );
}
