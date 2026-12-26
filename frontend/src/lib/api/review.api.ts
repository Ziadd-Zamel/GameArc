import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getReviews({
  page,
  per_page,
  status,
}: {
  page: number;
  per_page: number;
  status?: ReviewStatus;
}) {
  return api.get<ReviewsPage>("/reviews", { query: { page, limit: per_page, status } });
}
