/**
 * Only follow same-site paths after login or a session refresh, never an external URL (open redirect).
 * `fallback` is a path without the locale, e.g. the dashboard home after a staff login.
 */
export function safeCallback(
  raw: string | null | undefined,
  locale: string,
  fallback = "",
) {
  if (raw?.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\"))
    return raw;
  return `/${locale}${fallback}`;
}
