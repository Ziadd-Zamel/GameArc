/**
 * The shopper's IP, passed on to the API. The store calls the API from its own server, so without it the API would
 * count every shopper as the store in its rate limits (one person's wrong passwords would lock out everyone).
 * The API trusts X-Client-IP only with the shared key (STORE_SERVER_KEY, the same value on both servers).
 *
 * STORE_TRUST_PROXY: how many reverse proxies (nginx, load balancer) stand in front of the store. The shopper's IP
 * is that many places from the end of X-Forwarded-For; entries before it can be typed by anyone. 0 (the default)
 * passes nothing on. Server-only: no next/headers here, so the proxy can use it too.
 */

const hops = Math.max(0, Number.parseInt(process.env.STORE_TRUST_PROXY ?? "0", 10) || 0);
const IP = /^[0-9a-fA-F.:]{2,45}$/;

export function clientIp(headers: Headers): string | null {
  if (hops === 0) return null;
  const chain = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const ip = chain[chain.length - hops];
  return ip && IP.test(ip) ? ip : null;
}

/** The headers that pass the shopper's IP on; none without the key or a known IP */
export function clientIpHeaders(headers: Headers): Record<string, string> {
  const key = process.env.STORE_SERVER_KEY;
  const ip = clientIp(headers);
  return key && ip ? { "X-Store-Key": key, "X-Client-IP": ip } : {};
}
