"use server";

import { api } from "@/lib/connection/api-client";
import { storeAction } from "@/lib/connection/store-action";
import {
  myOrdersSchema,
  payOrderSchema,
  placeOrderSchema,
  quoteSchema,
  removeSavedAccountSchema,
  reviewSchema,
  savedAccountsSchema,
  serversSchema,
  steamInviteSchema,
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

/** The account countries a Steam game's edition can be sent to. Send the chosen one as fields.STEAM_COUNTRY */
export const getSteamCountriesService = storeAction(
  serversSchema,
  (data, ctx) =>
    api.get<SteamCountryList>("/orders/steam-countries", { query: data, ...ctx.auth, timeoutMs: 25_000 }),
  { auth: "optional" },
);

/** What an order would cost, with its discount. Nothing is placed or held */
export const quoteOrderService = storeAction(
  quoteSchema,
  (data, ctx) => api.post<OrderQuote>("/orders/quote", { json: data, ...ctx.auth }),
  { auth: "optional" },
);

/** The game accounts I topped up before in a product */
export const getSavedAccountsService = storeAction(
  savedAccountsSchema,
  (query, ctx) => api.get<SavedAccount[]>("/orders/me/accounts", { query, ...ctx.auth }),
  { auth: "required" },
);

export const removeSavedAccountService = storeAction(
  removeSavedAccountSchema,
  (data, ctx) => api.post<null>("/orders/me/accounts/remove", { json: data, ...ctx.auth }),
  { auth: "required" },
);

/** Reviews one of my delivered orders, once. It shows in the store after the team approves it */
export const reviewOrderService = storeAction(
  reviewSchema,
  ({ id, ...body }, ctx) =>
    api.post<NonNullable<MyOrder["review"]>>(`/orders/me/${id}/review`, { json: body, ...ctx.auth }),
  { auth: "required" },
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
  payOrderSchema,
  ({ id, ...json }, ctx) =>
    api.post<PayLink>(`/orders/me/${id}/pay`, { json, ...ctx.auth, timeoutMs: 30_000 }),
  { auth: "required" },
);

/** Cancels one of my unpaid orders. 409 when it is already paid */
export const cancelOrderService = storeAction(
  idSchema,
  ({ id }, ctx) => api.post<MyOrder>(`/orders/me/${id}/cancel`, { ...ctx.auth }),
  { auth: "required" },
);

/** A new Steam invite link, and the account's country, for my order that waits for one: the game is sent again, at no cost */
export const sendSteamInviteService = storeAction(
  steamInviteSchema,
  ({ id, ...json }, ctx) => api.post<MyOrder>(`/orders/me/${id}/steam-invite`, { json, ...ctx.auth }),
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
