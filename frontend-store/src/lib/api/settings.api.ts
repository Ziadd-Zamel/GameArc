import "server-only";

import { api } from "@/lib/connection/api-client";
import { CATALOGUE_REVALIDATE } from "@/lib/connection/config";

/** Store name, support and social links, announcement, maintenance, order switches. For the layout and checkout */
export function getPublicSettings() {
  return api.get<PublicSettings>("/settings/public", {
    next: { revalidate: CATALOGUE_REVALIDATE, tags: ["store", "settings"] },
  });
}
