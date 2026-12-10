"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  lowBalanceAlertSchema,
  providerActiveSchema,
  providerIdSchema,
} from "@/lib/schemas/provider.schema";

// Starts the sync in the background; the page follows its status
export const syncProviderService = adminAction(
  providerIdSchema,
  async ({ id }) => api.post<Provider>(`/providers/${id}/sync`),
);

// Turns the provider off (no syncs, orders or price comparison) or back on
export const setProviderActiveService = adminAction(
  providerActiveSchema,
  async ({ id, isActive }) =>
    api.patch<Provider>(`/providers/${id}`, { json: { isActive } }),
);

// Sets (or clears, with null) the amount under which the balance card warns
export const setLowBalanceAlertService = adminAction(
  lowBalanceAlertSchema,
  async ({ id, lowBalanceAlert }) =>
    api.patch<Provider>(`/providers/${id}`, { json: { lowBalanceAlert } }),
);
