import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getCoupons({
  page,
  per_page,
  search,
}: {
  page: number;
  per_page: number;
  search?: string;
}) {
  return api.get<Paginated<Coupon>>("/coupons", { query: { page, limit: per_page, search } });
}
