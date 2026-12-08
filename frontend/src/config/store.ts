/**
 * The customer store's address, used to show category links and the search preview in the dashboard.
 * Set NEXT_PUBLIC_STORE_URL in .env (e.g. https://gamearc.com).
 */
export const STORE_URL = (
  process.env.NEXT_PUBLIC_STORE_URL || "https://your-store.com"
).replace(/\/+$/, "");

export const STORE_HOST = STORE_URL.replace(/^https?:\/\//, "");
