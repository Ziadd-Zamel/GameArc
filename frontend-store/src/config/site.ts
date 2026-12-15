/**
 * Build-time settings of the store (read when `next build` runs, so a change needs a redeploy).
 * None of these is a secret. Server-only values (API_URL) never reach the browser: only variables named
 * NEXT_PUBLIC_* are put into browser code, and the store has none.
 */


/**
 * The store's public address, for full links: canonical URLs, hreflang, Open Graph, JSON-LD and the sitemap.
 * STORE_URL in the env; without it the production address.
 */
export const storeUrl = (process.env.STORE_URL || "https://gamearck.com").replace(/\/$/, "");
