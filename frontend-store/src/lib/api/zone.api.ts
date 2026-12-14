import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/** The countries the store sells in */
export function getZones() {
  return api.get<StoreZone[]>("/store/zones", catalogueCache("zones"));
}
