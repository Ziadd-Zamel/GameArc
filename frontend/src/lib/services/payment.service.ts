"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import { checkPaymentSchema, testJust2PaySchema } from "@/lib/schemas/payment.schema";

/** Asks Just2Pay about one payment now; the order is paid only if Just2Pay says so */
export const checkPaymentService = adminAction(checkPaymentSchema, async ({ id }) =>
  api.post<CardPayment>(`/payment-providers/payments/${id}/check`, { json: {} }),
);

export const testJust2PayService = adminAction(testJust2PaySchema, async () =>
  api.post<{ ok: boolean; cardPayable: boolean | null; error: string | null }>(
    "/payment-providers/just2pay/test",
    { json: {} },
  ),
);
