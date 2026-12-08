/** Only follow same-site paths after login or a session refresh, never an external URL (open redirect). */
export function safeCallback(raw: string | null | undefined, locale: string) {
  if (raw?.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\"))
    return raw;
  return `/${locale}`;
}
