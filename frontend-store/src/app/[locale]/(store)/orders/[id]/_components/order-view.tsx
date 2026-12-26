"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { trackPurchase } from "@/lib/tracking/client";
import { buttonVariants } from "@/components/ui/button";
import { useErrorMessage, useMyOrder, useSession } from "@/hooks";
import { isServiceError } from "@/lib/errors/service-error";
import { Link } from "@/i18n/navigation";
import { OrderDetails, OrderFrame } from "./order-details";
import { clearOrderDraft } from "@/lib/purchase/draft";
import { toMoney } from "@/lib/utils/localize";

/*
 * /orders/:id: one of my orders, where the payment page sends the customer back after paying. It checks again every few seconds
 * while the order still moves (waiting for payment, paid, in progress). An unpaid order has a button that
 * opens its payment page. The status is on top, in words for what was bought (a gift card, an ID top-up or a
 * login top-up); under it the product (with the game account or the codes) and the order (number, dates, total).
 * Signed out: a link to log in and come back. Someone else's order answers 404, shown as "not found".
 */
export default function OrderView({
  id,
  whatsapp,
  paymentMethods,
}: {
  id: string;
  whatsapp: string | null;
  paymentMethods: PaymentMethod[];
}) {
  // Translation
  const t = useTranslations("Store.order");

  // The order (kept fresh while it moves)
  const session = useSession();
  const order = useMyOrder(session.data ? id : null, { poll: true });
  const { message } = useErrorMessage(order.error);

  // Paid: the saved choice has done its job. Unpaid or cancelled, it stays, to continue from the checkout
  const status = order.data?.status;
  React.useEffect(() => {
    if (!status || status === "PENDING_PAYMENT" || status === "CANCELED") return;
    clearOrderDraft(id);
  }, [id, status]);

  // Paid: the purchase for the ad pixels (once per order; test orders are not sales)
  const bought = order.data?.paidAt && !order.data.isTest ? order.data : null;
  React.useEffect(() => {
    if (!bought) return;
    trackPurchase({
      id: bought.id,
      number: bought.number,
      productId: bought.productId,
      productSlug: bought.productSlug,
      kind: bought.kind,
      value: toMoney(bought.totalPrice) ?? 0,
      currency: bought.currency,
      quantity: bought.quantity,
    });
  }, [bought]);

  // Opened straight from its address: the empty page for a moment, never grey boxes
  if (session.isPending || (session.data && order.isPending)) {
    return (
      <OrderFrame>
        <div aria-busy className="min-h-[60vh]" />
      </OrderFrame>
    );
  }

  if (!session.data) {
    return (
      <OrderFrame>
        <CatalogueState
          illustration="search"
          titleAs="h1"
          title={t("login")}
          description={t("notFoundText")}
          action={
            <Link href={`/login?next=${encodeURIComponent(`/orders/${id}`)}`} className={buttonVariants()}>
              {t("login")}
            </Link>
          }
        />
      </OrderFrame>
    );
  }

  // Not this customer's order (or gone): believe that answer even if an older copy is still cached
  const missing =
    isServiceError(order.error) && ["not_found", "validation", "unauthorized"].includes(order.error.kind);
  if (!order.data || missing) {
    return (
      <OrderFrame>
        <CatalogueState
          illustration={missing ? "search" : "connection"}
          titleAs="h1"
          title={t(missing ? "notFound" : "errorTitle")}
          description={missing ? t("notFoundText") : (message ?? "")}
          action={
            <Link href="/account" className={buttonVariants()}>
              {t("myOrders")}
            </Link>
          }
        />
      </OrderFrame>
    );
  }

  return (
    <OrderFrame>
      <OrderDetails order={order.data} whatsapp={whatsapp} paymentMethods={paymentMethods} />
    </OrderFrame>
  );
}
