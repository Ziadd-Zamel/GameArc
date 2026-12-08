import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getSettings() {
  return api.get<StoreSettings>("/settings");
}
