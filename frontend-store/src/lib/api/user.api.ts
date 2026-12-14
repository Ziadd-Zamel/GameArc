import "server-only";

import { api } from "@/lib/connection/api-client";

/**
 * The signed-in customer, for Server Components (never cached: it is per person). A 401 means there is no session
 * or it ended: send the visitor to the login page.
 */
export function getMe() {
  return api.get<Customer>("/users/me", { auth: "required" });
}
