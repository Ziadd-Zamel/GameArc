import "server-only";

import { api } from "@/lib/connection/api-client";

interface OrdersQuery {
  page: number;
  per_page: number;
  search?: string;
  status?: OrderStatus;
  test?: "true" | "false";
  /** One customer's orders */
  user_id?: string;
}

export async function getOrders({
  page,
  per_page,
  search,
  status,
  test,
  user_id,
}: OrdersQuery) {
  return api.get<OrdersPage>("/orders", {
    query: {
      page,
      limit: per_page,
      search,
      status,
      isTest: test,
      userId: user_id,
    },
  });
}

export async function getOrderById(id: string) {
  return api.get<OrderDetails>(`/orders/${encodeURIComponent(id)}`);
}
