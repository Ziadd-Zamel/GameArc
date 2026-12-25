/**
 * Where the API is. API_URL is read on the server only (never NEXT_PUBLIC_*), so the browser never learns it.
 *
 * Local work uses the Development API. The Production address is refused: inside its own stack the dashboard reaches
 * the API at http://api:3000, so nothing but a wrong local setting ever names it.
 */
const PRODUCTION_API_HOST = "api.gamearck.com";

export function apiBaseUrl() {
  const base = process.env.API_URL;
  if (!base) throw new Error("API_URL is not set (see frontend/.env.example)");
  if (new URL(base).hostname === PRODUCTION_API_HOST)
    throw new Error("API_URL is the Production API. Use Development: https://dev.api.gamearck.com/api/v1");
  return base.replace(/\/$/, "");
}
