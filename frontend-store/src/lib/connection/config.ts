/**
 * Where the API is. API_URL is read on the server only (never NEXT_PUBLIC_*), so the browser never learns it:
 * every call goes through the store's own server (Server Components, Server Actions, the proxy).
 */
export function apiBaseUrl() {
  const base = process.env.API_URL;
  if (!base) throw new Error("API_URL is not set (see frontend-store/.env.example)");
  return base.replace(/\/$/, "");
}

/** Abort a call after this long, so a hung API never hangs a page */
export const DEFAULT_TIMEOUT_MS = 15_000;

/** Seconds a public catalogue read may be served from Next's cache (the API caches it 15s too) */
export const CATALOGUE_REVALIDATE = 60;
