"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  adminPlaceOrderSchema,
  attemptIdSchema,
  markPaidSchema,
  orderIdSchema,
  orderNoteSchema,
  orderReasonSchema,
  serverListSchema,
  verifyPlayerSchema,
} from "@/lib/schemas/order.schema";

const path = (id: string, action: string) => `/orders/${id}/${action}`;

export const markOrderPaidService = adminAction(
  markPaidSchema,
  async ({ id, ...body }) =>
    api.post<OrderDetails>(path(id, "mark-paid"), { json: body }),
);

export const fulfillOrderService = adminAction(orderIdSchema, async ({ id }) =>
  api.post<OrderDetails>(path(id, "fulfill"), { json: {} }),
);

export const retryOrderService = adminAction(orderIdSchema, async ({ id }) =>
  api.post<OrderDetails>(path(id, "retry"), { json: {} }),
);

export const refreshOrderService = adminAction(orderIdSchema, async ({ id }) =>
  api.post<OrderDetails>(path(id, "refresh"), { json: {} }),
);

export const cancelOrderService = adminAction(
  orderReasonSchema,
  async ({ id, reason }) =>
    api.post<OrderDetails>(path(id, "cancel"), {
      json: reason ? { reason } : {},
    }),
);

export const refundOrderService = adminAction(
  orderReasonSchema,
  async ({ id, reason }) =>
    api.post<OrderDetails>(path(id, "refund"), {
      json: reason ? { reason } : {},
    }),
);

export const setOrderNoteService = adminAction(
  orderNoteSchema,
  async ({ id, note }) =>
    api.patch<OrderDetails>(path(id, "note"), { json: { note } }),
);

export const markAttemptFailedService = adminAction(
  attemptIdSchema,
  async ({ id, attemptId }) =>
    api.post<OrderDetails>(`/orders/${id}/attempts/${attemptId}/mark-failed`, {
      json: {},
    }),
);

/** Empty fields are left out, so the API only checks the ones that were filled */
const filled = (fields: Partial<Record<OrderFieldKind, string>>) =>
  Object.fromEntries(
    Object.entries(fields).filter(([, v]) => v && v.trim() !== ""),
  );

export const adminPlaceOrderService = adminAction(
  adminPlaceOrderSchema,
  async ({ fields, ...body }) =>
    api.post<OrderListItem & { paymentUrl: string | null }>("/orders/admin", {
      json: { ...body, quantity: 1, fields: filled(fields) },
    }),
);

export const verifyPlayerService = adminAction(
  verifyPlayerSchema,
  async ({ packageId, fields }) =>
    api.post<{
      valid: boolean | null;
      playerName: string | null;
      message: string | null;
    }>("/orders/verify-player", {
      json: { packageId, fields: filled(fields) },
    }),
  { readOnly: true },
);

/** The servers a game's provider offers, for a dropdown; empty when it has no list (type the server instead) */
export const serverListService = adminAction(
  serverListSchema,
  async ({ packageId }) =>
    api.get<{
      listId: string | null;
      servers: { label: string; value: string }[];
    }>("/orders/servers", {
      query: { packageId },
    }),
  { readOnly: true },
);
