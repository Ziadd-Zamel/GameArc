import "server-only";

import { api } from "@/lib/connection/api-client";

/*
 * The signed-in customer's orders, for Server Components (never cached: they are per person). A 401 means there is
 * no session or it ended: send the visitor to the login page.
 */

export function getMyOrders(query: { page?: number; limit?: number; status?: OrderStatus } = {}) {
  return api.get<Paginated<MyOrder>>("/orders/me", { auth: "required", query });
}

/** One of my orders: the page Cashly sends the customer back to. 404 when it isn't theirs */
export function getMyOrder(id: string) {
  return api.get<MyOrder>(`/orders/me/${encodeURIComponent(id)}`, { auth: "required" });
}

/** Where a Steam game's edition can be sent, for its product page. The API keeps it, so this is quick */
export function getSteamCountries(packageId: string) {
  return api.get<SteamCountryList>("/orders/steam-countries", {
    query: { packageId },
    timeoutMs: 2_000,
    next: { revalidate: 3600, tags: ["store", "servers"] },
  });
}

/**
 * A game's server list for its product page, read on the server so the page shows the select from the start.
 * Cached an hour (server lists hardly change), which also keeps the store's server far under the lookup limit.
 */
export function getServerList(packageId: string) {
  return api.get<ServerList>("/orders/servers", {
    query: { packageId },
    // A supplier can take seconds the first time: the page opens without the list, and the browser brings it
    timeoutMs: 2_000,
    next: { revalidate: 3600, tags: ["store", "servers"] },
  });
}
