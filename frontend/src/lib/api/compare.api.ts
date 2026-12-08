import "server-only";

import { api } from "@/lib/connection/api-client";

interface CompareQuery {
  search: string;
  kind: CompareKind;
  /** Only offers the provider has in stock */
  inStock: boolean;
}

/** Searches every provider's synced catalog at once (our database only: no provider is called) */
export async function compareProviders({
  search,
  kind,
  inStock,
}: CompareQuery) {
  return api.get<CompareResult>("/compare", {
    query: { search, kind, inStock: inStock ? "true" : undefined },
  });
}
