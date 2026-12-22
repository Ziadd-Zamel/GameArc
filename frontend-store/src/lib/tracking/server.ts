import "server-only";

import { cookies, headers } from "next/headers";
import { api } from "@/lib/connection/api-client";
import { clientIp } from "@/lib/connection/client-ip";
import type { StorePixel } from "@/lib/tracking/client";

/** The pixels set in the dashboard (no tokens). Cached a minute: a change shows on the store within that */
export async function getStorePixels(): Promise<StorePixel[]> {
  const res = await api.get<{ pixels: StorePixel[] }>("/store/tracking", {
    timeoutMs: 3_000,
    next: { revalidate: 60, tags: ["store", "tracking"] },
  });
  return res.ok ? res.data.pixels : [];
}

/** Plain ASCII only: a crafted cookie is left out, so it can never get an order refused */
const cut = (v: string | undefined, max: number) =>
  v && /^[\x20-\x7E]+$/.test(v) ? v.slice(0, max) : undefined;

/**
 * The visit an order comes from, sent with the order so the server can report the purchase to the ad platforms
 * and to the visit log: anonymous ids and the ad platforms' own click cookies. The shopper's IP and browser are
 * deleted from the order once the purchase is reported (see the API's purchases.service).
 */
export async function orderTracking() {
  const [jar, head] = await Promise.all([cookies(), headers()]);
  const get = (name: string) => jar.get(name)?.value;
  // _ga is "GA1.1.<client id>": GA4 wants the last two parts
  const ga = get("_ga")?.split(".").slice(-2).join(".");
  const valid = (v: string | undefined) => (v && /^[\w-]{8,40}$/.test(v) ? v : undefined);
  const tracking = {
    visitorId: valid(get("ga_vid")),
    sessionId: valid(get("ga_sid")),
    // Always on in this store (see the privacy policy); the API sends a purchase to the ad platforms only with it
    adConsent: true,
    fbp: cut(get("_fbp"), 200),
    fbc: cut(get("_fbc"), 500),
    ttp: cut(get("_ttp"), 200),
    ttclid: cut(get("ttclid"), 500),
    gclid: cut(get("gclid"), 500),
    gaClientId: cut(ga, 100),
    userAgent: cut(head.get("user-agent") ?? undefined, 500),
    ip: clientIp(head) ?? undefined,
    pageUrl: cut(head.get("referer")?.split("?")[0], 500),
  };
  return Object.fromEntries(Object.entries(tracking).filter(([, v]) => v !== undefined && v !== ""));
}
