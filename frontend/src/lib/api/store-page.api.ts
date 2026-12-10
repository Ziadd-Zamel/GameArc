import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getStorePage(key: StorePageKey) {
  return api.get<StorePage>(`/store-pages/${key}`);
}
