import "server-only";

import { api } from "@/lib/connection/api-client";

interface CustomersQuery {
  page: number;
  per_page: number;
  search?: string;
  status?: CustomerStatus;
  zone_id?: string;
}

/** Customers only: the API's /users lists every role, so this always asks for role USER. */
export async function getCustomers({
  page,
  per_page,
  search,
  status,
  zone_id,
}: CustomersQuery) {
  return api.get<Paginated<Customer>>("/users", {
    query: {
      page,
      limit: per_page,
      role: "USER",
      search,
      zoneId: zone_id,
      isActive:
        status === "active"
          ? "true"
          : status === "blocked"
            ? "false"
            : undefined,
    },
  });
}

/** One customer. An admin's id answers 404 here, so the customer pages never open staff accounts. */
export async function getCustomerById(
  id: string,
): Promise<ApiResult<Customer>> {
  const result = await api.get<Customer>(`/users/${encodeURIComponent(id)}`);
  if (result.ok && result.data.role !== "USER")
    return { ok: false, status: 404, message: "Customer not found" };
  return result;
}

/** What a customer bought: orders by status, money spent and refunded, first and last order */
export async function getCustomerSummary(id: string) {
  return api.get<CustomerSummary>(`/users/${encodeURIComponent(id)}/summary`);
}
