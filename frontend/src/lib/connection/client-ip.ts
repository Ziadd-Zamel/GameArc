import "server-only";

/**
 * The visitor's IP, passed on to the API. The dashboard calls the API from its own server, so without it every login
 * would count as one address in the API's rate limits, and a stranger's wrong passwords would lock out all staff.
 * The API trusts X-Client-IP only with the shared key (STORE_SERVER_KEY, the same value on both servers).
 *
 * DASHBOARD_TRUST_PROXY: how many reverse proxies stand in front of the dashboard. The visitor's IP is that many
 * places from the end of X-Forwarded-For; entries before it can be typed by anyone. 0 (the default) passes nothing on.
 */
const hops = Math.max(0, Number.parseInt(process.env.DASHBOARD_TRUST_PROXY ?? "0", 10) || 0);
const IP = /^[0-9a-fA-F.:]{2,45}$/;

/** The headers that pass the visitor's IP on; none without the key or a known IP */
export function clientIpHeaders(headers: Headers): Record<string, string> {
  const key = process.env.STORE_SERVER_KEY;
  if (!key || hops === 0) return {};
  const chain = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const ip = chain[chain.length - hops];
  return ip && IP.test(ip) ? { "X-Store-Key": key, "X-Client-IP": ip } : {};
}
