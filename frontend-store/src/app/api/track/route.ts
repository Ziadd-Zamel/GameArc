import { z } from "zod";
import { api } from "@/lib/connection/api-client";

/*
 * The browser's visit log (src/lib/tracking/client.ts) arrives here and goes on to the API from the store's server,
 * with the shopper's IP for its rate limit. Only this site's own pages may post (the Origin is checked), the body is
 * small and checked, and the answer is always 204: nothing here can slow or break a page.
 */

const MAX_BYTES = 16_000;
/** Crawlers and speed tests that run scripts are not visitors */
const BOT = /bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit|preview/i;
const event = z.object({
  type: z.enum(["PAGE_VIEW", "VIEW_ITEM", "SELECT_PACKAGE", "BEGIN_CHECKOUT"]),
  path: z.string().max(255),
  locale: z.enum(["ar", "en"]).optional(),
  productSlug: z.string().max(120).optional(),
  packageId: z.string().uuid().optional(),
  value: z.number().min(0).max(1_000_000).optional(),
  referrer: z.string().max(255).optional(),
  utm: z
    .object({ source: z.string().max(100), medium: z.string().max(100), campaign: z.string().max(100) })
    .partial()
    .optional(),
});
const body = z
  .object({
    visitorId: z.string().regex(/^[\w-]{8,40}$/),
    sessionId: z.string().regex(/^[\w-]{8,40}$/),
    device: z.enum(["mobile", "tablet", "desktop"]).optional(),
    events: z.array(event).min(1).max(20),
  })
  .strict();

/** The body as text, or null as soon as it passes the limit: a huge one is never read into memory */
async function readSmall(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES || !req.body) return null;
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done: end, value } = await reader.read();
    if (end) return Buffer.concat(chunks).toString("utf8");
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

const done = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  if (BOT.test(req.headers.get("user-agent") ?? "bot")) return done();
  const origin = req.headers.get("origin");
  // Behind the proxy the request URL is the internal one: compare with the host the shopper asked for
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && URL.parse(origin)?.host !== host) return done();
  let parsed;
  try {
    const text = await readSmall(req);
    if (text === null) return done();
    parsed = body.safeParse(JSON.parse(text));
  } catch {
    return done();
  }
  if (!parsed.success) return done();
  await api.post("/store/events", {
    json: parsed.data,
    // The API takes events only from the store's own server
    headers: process.env.STORE_SERVER_KEY ? { "X-Store-Key": process.env.STORE_SERVER_KEY } : undefined,
    timeoutMs: 4_000,
  });
  return done();
}
