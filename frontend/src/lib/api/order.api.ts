import "server-only";

import { api } from "@/lib/connection/api-client";

interface OrdersQuery {
  page: number;
  per_page: number;
  search?: string;
  status?: OrderStatus;
  test?: "true" | "false";
}

export async function getOrders({ page, per_page, search, status, test }: OrdersQuery) {
  return api.get<OrdersPage>("/orders", {
    query: { page, limit: per_page, search, status, isTest: test },
  });
}

export async function getOrderById(id: string) {
  return api.get<OrderDetails>(`/orders/${encodeURIComponent(id)}`);
}
