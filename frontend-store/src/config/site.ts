/**
 * Build-time settings of the store (read when `next build` runs, so a change needs a redeploy).
 * None of these is a secret. Server-only values (API_URL) never reach the browser: only variables named
 * NEXT_PUBLIC_* are put into browser code, and the store has none.
 */

/** Search engines may index the store only when STORE_INDEXING=on. Anything else (the default): noindex. */
export const allowIndexing = process.env.STORE_INDEXING === "on";
