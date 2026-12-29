/**
 * The customer store's address, used to show product links and the search preview in the dashboard.
 * Set NEXT_PUBLIC_STORE_URL in .env (e.g. https://gamearc.com).
 */
export const STORE_URL = (process.env.NEXT_PUBLIC_STORE_URL || "https://your-store.com").replace(/\/+$/, "");

export const STORE_HOST = STORE_URL.replace(/^https?:\/\//, "");

const PRODUCT_PAGE: Record<ProductKind, string> = {
  TOPUP: "/top-ups",
  GIFT_CARD: "/gift-cards",
  STEAM_GAME: "/gift-games",
};

/** A product's page on the store: each kind has its own (without a slug, that kind's page) */
export const storeProductPath = (kind: ProductKind, slug?: string) =>
  slug ? `${PRODUCT_PAGE[kind]}/${slug}` : PRODUCT_PAGE[kind];
