/**
 * Every React Query key in one place, so invalidating "all my orders" or "the session" can't miss a spelling.
 * Keys never contain secrets (codes, tokens, passwords).
 */
export const queryKeys = {
  session: ["session"] as const,
  orders: {
    all: ["orders"] as const,
    list: (query: object) => ["orders", "list", query] as const,
    one: (id: string) => ["orders", "one", id] as const,
  },
  servers: (packageId: string) => ["servers", packageId] as const,
  catalog: {
    all: ["catalog"] as const,
    search: (query: object) => ["catalog", "search", query] as const,
    products: (query: object) => ["catalog", "products", query] as const,
    category: (slug: string, query: object) => ["catalog", "category", slug, query] as const,
    product: (slug: string, zone?: string) => ["catalog", "product", slug, zone ?? ""] as const,
    avatars: ["catalog", "avatars"] as const,
  },
};
