import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/** Live products and text pages, for sitemap.xml */
export function getStoreSitemap() {
  return api.get<StoreSitemap>("/store/sitemap", catalogueCache("sitemap"));
}
