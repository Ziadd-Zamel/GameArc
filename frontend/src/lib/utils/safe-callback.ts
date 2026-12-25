/**
 * Only follow same-site paths after login or a session refresh, never an external URL (open redirect).
 * Browsers drop tabs and line breaks and read \ as /, so "/<tab>/other.site" would leave the site: refused anywhere.
 * `fallback` is a path without the locale, e.g. the dashboard home after a staff login.
 */
export function safeCallback(raw: string | null | undefined, locale: string, fallback = "") {
  if (raw && /^\/(?!\/)[^\\\t\r\n]*$/.test(raw)) return raw;
  return `/${locale}${fallback}`;
}
