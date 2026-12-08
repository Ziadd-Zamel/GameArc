/** Shared by the proxy, NextAuth and the client, so it must stay free of server-only imports. */

/** The jwt callback refreshes the access token (15 min) when less than this is left. */
export const REFRESH_MARGIN_MS = 5 * 60 * 1000;

/** The SessionProvider polls this often (seconds), so an open dashboard refreshes inside the margin. */
export const SESSION_POLL_SECONDS = 4 * 60;

/** With less than this left, the proxy sends a page load through /refresh before rendering. */
export const PROXY_EXPIRY_MARGIN_MS = 60 * 1000;
