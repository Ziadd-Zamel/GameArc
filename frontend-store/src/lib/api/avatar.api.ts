import "server-only";

import { api } from "@/lib/connection/api-client";
import { catalogueCache } from "@/lib/connection/config";

/** The avatars a customer can pick for their profile */
export function getStoreAvatars() {
  return api.get<StoreAvatar[]>("/store/avatars", catalogueCache("avatars"));
}
