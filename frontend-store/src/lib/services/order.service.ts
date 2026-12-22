"use server";

import { api } from "@/lib/connection/api-client";
import { storeAction } from "@/lib/connection/store-action";
import {
  myOrdersSchema,
  placeOrderSchema,
  serversSchema,
  verifyPlayerSchema,
} from "@/lib/schemas/order.schema";
import { idSchema } from "@/lib/schemas/shared.schema";
import { orderTracking } from "@/lib/tracking/server";

/** Buying and the customer's orders */

/**
 * Checks a Player ID with the providers before buying (rate limited). valid: false → show `message`;
 * valid: null → this game can't be checked, the order can still go through.
 */
export const verifyPlayerService = storeAction(
  verifyPlayerSchema,
  (data, ctx) =>
    api.post<PlayerCheck>("/orders/verify-player", { json: data, ...ctx.auth, timeoutMs: 25_000 }),
  { auth: "optional" },
);

/** The servers to pick from for a package. Send `listId` as serverListId with the order */
export const getServersService = storeAction(
  serversSchema,
  (data, ctx) => api.get<ServerList>("/orders/servers", { query: data, ...ctx.auth, timeoutMs: 25_000 }),
  { auth: "optional" },
);

/**
 * A signed-in customer places an order (it waits for payment). Answers the order with `paymentUrl`: send the
 * browser there. No paymentUrl: payOrderService(order.id). Same idempotencyKey on a retry → the same order.
 */
export const placeOrderService = storeAction(
  placeOrderSchema,
  async ({ idempotencyKey, ...body }, ctx) =>
    api.post<CustomerOrder>("/orders", {
      json: { ...body, tracking: await orderTracking() },
      headers: { "Idempotency-Key": idempotencyKey },
      ...ctx.auth,
      timeoutMs: 30_000,
    }),
  { auth: "required" },
);

/** The payment link for one of my unpaid orders (made now if placing the order couldn't get one) */
export const payOrderService = storeAction(
  idSchema,
  ({ id }, ctx) => api.post<PayLink>(`/orders/me/${id}/pay`, { ...ctx.auth, timeoutMs: 30_000 }),
  { auth: "required" },
);

/** Cancels one of my unpaid orders. 409 when it is already paid */
export const cancelOrderService = storeAction(
  idSchema,
  ({ id }, ctx) => api.post<MyOrder>(`/orders/me/${id}/cancel`, { ...ctx.auth }),
  { auth: "required" },
);

/** My orders, a page at a time, optionally by status */
export const getMyOrdersService = storeAction(
  myOrdersSchema,
  (query, ctx) => api.get<Paginated<MyOrder>>("/orders/me", { query, ...ctx.auth }),
  { auth: "required" },
);

/** One of my orders (status, gift codes once delivered). For polling after payment */
export const getMyOrderService = storeAction(
  idSchema,
  ({ id }, ctx) => api.get<MyOrder>(`/orders/me/${id}`, { ...ctx.auth }),
  { auth: "required" },
);
