"use server";

import { rememberShopper, saveSession } from "@/lib/auth/session";
import { api } from "@/lib/connection/api-client";
import { storeAction } from "@/lib/connection/store-action";
import { checkoutSchema } from "@/lib/schemas/order.schema";
import { orderTracking } from "@/lib/tracking/server";

/**
 * Checkout for a new customer: the account and the order in one request. The account is signed in at once (its
 * session is saved here, before the browser goes to Cashly). Then:
 *   payment.status READY        → send the browser to payment.paymentUrl
 *   payment.status PAID         → test mode: show the order
 *   payment.status UNAVAILABLE  → the order is kept: payOrderService(order.id) later
 * 409 ACCOUNT_EXISTS: nothing was made. Log in (or recover the account), then placeOrderService.
 * Send the same idempotencyKey again on a retry: the API returns the order it already made.
 */
export const checkoutService = storeAction(checkoutSchema, async ({ idempotencyKey, ...body }) => {
  const res = await api.post<CheckoutAnswer>("/checkout", {
    json: { ...body, tracking: await orderTracking() },
    headers: { "Idempotency-Key": idempotencyKey },
    timeoutMs: 30_000, // creates the account, the order and the payment page
  });
  if (!res.ok) return res;
  const { accessToken, refreshToken, ...rest } = res.data;
  await saveSession({ accessToken, refreshToken });
  await rememberShopper(rest.user);
  return { ok: true, status: res.status, data: rest };
});
