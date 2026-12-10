import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getOverview() {
  return api.get<OverviewData>("/overview");
}
