/**
 * Build-time settings of the store (read when `next build` runs, so a change needs a redeploy).
 * None of these is a secret. Server-only values (API_URL) never reach the browser: only variables named
 * NEXT_PUBLIC_* are put into browser code, and the store has none.
 */

/** Search engines may index the store only when STORE_INDEXING=on. Anything else (the default): noindex. */
export const allowIndexing = process.env.STORE_INDEXING === "on";

/**
 * The internal design review page (/design-review) exists only in `next dev`, or in a build made with DESIGN_REVIEW=on.
 * Production builds leave it off, so the route answers 404 there; robots rules are not the protection.
 */
export const designReviewEnabled = process.env.NODE_ENV === "development" || process.env.DESIGN_REVIEW === "on";
