"use server";

import { getCustomerById } from "@/lib/api/customer.api";
import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  customerIdSchema,
  customerStatusSchema,
  updateCustomerSchema,
} from "@/lib/schemas/customer.schema";

/**
 * The API's /users/:id endpoints work on any account. These services only touch customers:
 * an admin's id fails here (404), so the customers screens can't block, edit or delete staff.
 */
async function ensureCustomer(id: string): Promise<ApiFailure | null> {
  const result = await getCustomerById(id);
  return result.ok ? null : result;
}

export const updateCustomerService = adminAction(
  updateCustomerSchema,
  async ({ id, ...data }) => {
    const notCustomer = await ensureCustomer(id);
    if (notCustomer) return notCustomer;
    return api.patch<Customer>(`/users/${id}`, { json: data });
  },
);

export const setCustomerStatusService = adminAction(
  customerStatusSchema,
  async ({ id, isActive }) => {
    const notCustomer = await ensureCustomer(id);
    if (notCustomer) return notCustomer;
    // Blocking also ends the customer's sessions on the API
    return api.patch<Customer>(`/users/${id}`, { json: { isActive } });
  },
);

export const deleteCustomerService = adminAction(
  customerIdSchema,
  async ({ id }) => {
    const notCustomer = await ensureCustomer(id);
    if (notCustomer) return notCustomer;
    return api.delete(`/users/${id}`);
  },
);
