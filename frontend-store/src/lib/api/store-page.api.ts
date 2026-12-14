import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/** about, terms, privacy, refund, delivery, contact (text in both languages). 404 when the page has no text */
export function getStorePage(key: StorePageKey) {
  return api.get<StoreTextPage>(`/store/pages/${key}`, catalogueCache("pages", `page:${key}`));
}
