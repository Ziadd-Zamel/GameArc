import "server-only";

import { api } from "@/lib/connection/api-client";

/**
 * The signed-in customer's own data, for Server Components (never cached: it is per person). A 401 means there is
 * no session or it ended: send the visitor to the login page.
 */

export function getMe() {
  return api.get<Customer>("/users/me", { auth: "required" });
}

export function getMyOrders(query: { page?: number; limit?: number; status?: OrderStatus } = {}) {
  return api.get<Paginated<MyOrder>>("/orders/me", { auth: "required", query });
}

/** One of my orders: the page Cashly sends the customer back to. 404 when it isn't theirs */
export function getMyOrder(id: string) {
  return api.get<MyOrder>(`/orders/me/${encodeURIComponent(id)}`, { auth: "required" });
}
