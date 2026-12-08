import "server-only";

import { api } from "@/lib/connection/api-client";

/** Market rates per 1 USD (the API caches them; refreshed daily at the source) */
export async function getExchangeRates() {
  return api.get<ExchangeRates>("/exchange-rates");
}
