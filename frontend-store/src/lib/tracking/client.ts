/*
 * The store's visitor tracking, in the browser. Two parts:
 *   1. GameArc's own visit log (anonymous ids, pages, products, packages, checkout starts): batched and sent to
 *      /api/track in the background, so the dashboard can show visits per product and each visitor's path.
 *   2. Ad and analytics pixels (GTM, GA4, Meta, TikTok, Google Ads, Snap) chosen in the dashboard: always on (the
 *      owner's decision, stated in the privacy policy), only on the pages each pixel is set for, and only once the
 *      page has loaded and is idle.
 * Nothing here holds names, emails, phones, passwords or player IDs. Purchases are reported by the server (the
 * browser only repeats them to the pixels, with the same event id, so each platform counts the order once).
 */

import { productPath, productSlugOf } from "@/lib/utils/product-path";

export type StorePixel = {
  id: string;
  platform: "GTM" | "GA4" | "META" | "TIKTOK" | "GOOGLE_ADS" | "SNAP";
  pixelId: string;
  conversionLabel: string | null;
  scope: "ALL" | "PAGES";
  paths: string[];
};

export type TrackEvent =
  | { type: "VIEW_ITEM"; productSlug: string; name?: string; value?: number }
  | { type: "SELECT_PACKAGE"; productSlug?: string; packageId: string; name?: string; value?: number }
  | { type: "BEGIN_CHECKOUT"; productSlug: string; packageId: string; value?: number };

const VISITOR_COOKIE = "ga_vid";
const SESSION_COOKIE = "ga_sid";
const SESSION_MS = 30 * 60_000;
const YEAR_S = 365 * 24 * 60 * 60;
const FLUSH_MS = 4_000;

type Queued = {
  type: string;
  path: string;
  locale?: string;
  productSlug?: string;
  packageId?: string;
  value?: number;
  referrer?: string;
  utm?: { source?: string; medium?: string; campaign?: string };
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; callMethod?: unknown };
    _fbq?: unknown;
    ttq?: unknown[] & Record<string, unknown>;
    snaptr?: ((...args: unknown[]) => void) & { queue?: unknown[]; handleRequest?: unknown };
  }
}

// ── Cookies ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** Kept for this page when the browser blocks cookies, so the visit still holds */
const memory = new Map<string, string>();

function readCookie(name: string) {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    if (m) return decodeURIComponent(m[1]!);
  } catch {
    // Blocked, or a value that can't be read: as if there were none
  }
  return memory.get(name);
}

function writeCookie(name: string, value: string, maxAgeS: number) {
  memory.set(name, value);
  try {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeS}; Path=/; SameSite=Lax${secure}`;
    // The cookie works: it alone decides (a visit must end when its cookie does)
    if (document.cookie.includes(`${name}=`)) memory.delete(name);
  } catch {
    // Blocked: memory holds it
  }
}

/** Tracking must never break the store: whatever goes wrong in it stops here */
function safely(fn: () => void) {
  try {
    fn();
  } catch {
    // Nothing to do: the shopper sees and loses nothing
  }
}

const randomId = (prefix: string) =>
  `${prefix}_${crypto.getRandomValues(new Uint32Array(3)).reduce((s, n) => s + n.toString(36), "")}`.slice(
    0,
    40,
  );

// ── Visit ───────────────────────────────────────────────────────────────────────────────────────────────────────

let visitorId = "";
let sessionId = "";
let sessionIsNew = false;
let pixels: StorePixel[] = [];
let locale = "ar";
const loaded = new Set<string>();
const queue: Queued[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

/** The store path without the locale ("/ar/top-ups/x" → "/top-ups/x") */
export function storePath(pathname: string) {
  const stripped = pathname.replace(/^\/(ar|en)(?=\/|$)/, "");
  return stripped || "/";
}

/**
 * Pages where shoppers type account passwords or see gift card codes and orders: ad scripts are never started or
 * fed there. (One already running from an earlier page stays in the tab until the next full page load.)
 */
const PRIVATE = /^\/(login|register|forgot-password|reset-password|account|checkout|orders)(\/|$)/;

function device() {
  const w = window.innerWidth;
  return w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
}

/** Keeps the visit going 30 minutes after the last page; a new visit after that */
function touchSession() {
  const now = readCookie(SESSION_COOKIE);
  sessionIsNew = !now;
  sessionId = now ?? randomId("s");
  writeCookie(SESSION_COOKIE, sessionId, SESSION_MS / 1000);
}

/** Ad click ids from the address, kept so a purchase later can be matched to the ad (Meta, TikTok, Google) */
function keepClickIds() {
  const params = new URLSearchParams(location.search);
  const clickId = (name: string) => {
    const v = params.get(name);
    // Real click ids are plain letters, digits and - _ . : anything else is a crafted link
    return v && /^[\w.~-]{1,450}$/.test(v) ? v : undefined;
  };
  const fbclid = clickId("fbclid");
  const ttclid = clickId("ttclid");
  const gclid = clickId("gclid");
  if (fbclid && !readCookie("_fbc")) writeCookie("_fbc", `fb.1.${Date.now()}.${fbclid}`, 90 * 86400);
  if (ttclid) writeCookie("ttclid", ttclid, 30 * 86400);
  if (gclid) writeCookie("gclid", gclid, 90 * 86400);
}

export const initTracking = (opts: { pixels: StorePixel[]; locale: string }) => safely(() => start(opts));

function start(opts: { pixels: StorePixel[]; locale: string }) {
  pixels = opts.pixels;
  locale = opts.locale;
  visitorId = readCookie(VISITOR_COOKIE) ?? randomId("v");
  writeCookie(VISITOR_COOKIE, visitorId, YEAR_S);
  addEventListener("pagehide", flush);
  addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush());
}

// ── GameArc's own visit log ─────────────────────────────────────────────────────────────────────────────────────

function enqueue(e: Queued) {
  if (!visitorId) return;
  queue.push(e);
  if (queue.length >= 20) flush();
  // Never while the page is still loading
  else whenIdle(() => (timer ??= setTimeout(flush, FLUSH_MS)));
}

/** Sends what is queued without holding up the page (sendBeacon survives the tab closing) */
function flush() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (queue.length === 0 || !visitorId) return;
  const events = queue.splice(0, 20);
  const body = JSON.stringify({ visitorId, sessionId, device: device(), events });
  const sent = navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }));
  if (!sent)
    void fetch("/api/track", {
      method: "POST",
      body,
      keepalive: true,
      headers: { "Content-Type": "application/json" },
    }).catch(() => {});
  if (queue.length) flush();
}

/** A page was opened (client navigations included) */
export const trackPage = (pathname: string) => safely(() => logPage(pathname));

function logPage(pathname: string) {
  if (!visitorId) return;
  touchSession();
  const path = storePath(pathname);
  const first: Partial<Queued> = {};
  if (sessionIsNew) {
    const params = new URLSearchParams(location.search);
    const utm = {
      source: params.get("utm_source") ?? undefined,
      medium: params.get("utm_medium") ?? undefined,
      campaign: params.get("utm_campaign") ?? undefined,
    };
    if (utm.source || utm.medium || utm.campaign) first.utm = trim(utm);
    const ref = document.referrer ? safeHost(document.referrer) : undefined;
    if (ref && ref !== location.hostname) first.referrer = ref;
  }
  keepClickIds();
  enqueue({ type: "PAGE_VIEW", path, locale, ...first });
  // After the page has loaded and is idle: ad scripts never compete with the store's own
  if (!PRIVATE.test(path)) {
    whenIdle(() => {
      syncPixels(path);
      pixelPageView(path);
      sendWaitingPurchase();
    });
  }
}

function trim(utm: Record<string, string | undefined>) {
  return Object.fromEntries(Object.entries(utm).flatMap(([k, v]) => (v ? [[k, v.slice(0, 100)]] : [])));
}

function safeHost(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return undefined;
  }
}

/** A shopper action on the store: kept in the visit log and passed to the pixels that run on this page */
export const track = (e: TrackEvent) => safely(() => logEvent(e));

function logEvent(e: TrackEvent) {
  if (!visitorId) return;
  const path = storePath(location.pathname);
  enqueue({
    type: e.type,
    path,
    locale,
    productSlug: e.productSlug,
    packageId: "packageId" in e ? e.packageId : undefined,
    value: e.value,
  });
  if (e.type === "BEGIN_CHECKOUT") flush();
  if (!PRIVATE.test(path)) whenIdle(() => pixelEvent(e, path));
}

// ── Pixels ──────────────────────────────────────────────────────────────────────────────────────────────────────

function runsOn(p: StorePixel, path: string) {
  if (p.scope === "ALL") return true;
  // Rules written for /products/… keep working: each product had that address before its kind's page
  const slug = productSlugOf(path);
  const paths = slug ? [path, `/products/${slug}`] : [path];
  return p.paths.some((x) =>
    paths.some((at) => (x.endsWith("*") ? at.startsWith(x.slice(0, -1)) : at === x)),
  );
}

const active = (path: string) => pixels.filter((p) => loaded.has(p.id) && runsOn(p, path));

function whenIdle(fn: () => void) {
  const task = () => safely(fn);
  const run = () =>
    "requestIdleCallback" in window ? requestIdleCallback(task, { timeout: 3000 }) : setTimeout(task, 1500);
  if (document.readyState === "complete") run();
  else addEventListener("load", run, { once: true });
}

function script(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function gtagReady() {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag reads the arguments object itself
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
}

/** Loads the pixels set for this page that are not loaded yet (a pixel for one page loads when that page opens) */
function syncPixels(path: string) {
  for (const p of pixels) {
    if (loaded.has(p.id) || !runsOn(p, path)) continue;
    loaded.add(p.id);
    load(p);
  }
}

function load(p: StorePixel) {
  const id = encodeURIComponent(p.pixelId);
  switch (p.platform) {
    case "GTM":
      window.dataLayer = window.dataLayer ?? [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      script(`https://www.googletagmanager.com/gtm.js?id=${id}`);
      break;
    case "GA4":
    case "GOOGLE_ADS":
      gtagReady();
      if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
        script(`https://www.googletagmanager.com/gtag/js?id=${id}`);
      }
      // Page views are sent by trackPage, so the first one is not counted twice
      window.gtag!("config", p.pixelId, { send_page_view: false });
      break;
    case "META": {
      if (!window.fbq) {
        const fbq = function (...args: unknown[]) {
          if (fbq.callMethod) (fbq.callMethod as (...a: unknown[]) => void)(...args);
          else fbq.queue!.push(args);
        } as NonNullable<Window["fbq"]>;
        fbq.queue = [];
        fbq.loaded = true;
        (fbq as unknown as Record<string, unknown>).version = "2.0";
        (fbq as unknown as Record<string, unknown>).push = fbq;
        // The store reports its own page changes: Meta doing it too would count them twice
        (fbq as unknown as Record<string, unknown>).disablePushState = true;
        window.fbq = fbq;
        window._fbq = fbq;
        script("https://connect.facebook.net/en_US/fbevents.js");
      }
      window.fbq("init", p.pixelId);
      break;
    }
    case "TIKTOK": {
      const ttq = (window.ttq = window.ttq ?? ([] as unknown as NonNullable<Window["ttq"]>));
      if (!ttq.load) {
        const methods = [
          "page",
          "track",
          "identify",
          "instances",
          "debug",
          "on",
          "off",
          "once",
          "ready",
          "alias",
          "group",
          "enableCookie",
          "disableCookie",
          "holdConsent",
          "revokeConsent",
          "grantConsent",
        ];
        for (const m of methods) ttq[m] = (...args: unknown[]) => ttq.push([m, ...args]);
        ttq.load = (sdk: string) => {
          const u = "https://analytics.tiktok.com/i18n/pixel/events.js";
          const i = ((ttq._i as Record<string, unknown>) ??= {});
          i[sdk] = Object.assign([], { _u: u });
          ((ttq._t as Record<string, number>) ??= {})[sdk] = Date.now();
          ((ttq._o as Record<string, unknown>) ??= {})[sdk] = {};
          script(`${u}?sdkid=${encodeURIComponent(sdk)}&lib=ttq`);
        };
      }
      (ttq.load as (id: string) => void)(p.pixelId);
      break;
    }
    case "SNAP": {
      if (!window.snaptr) {
        const snaptr = function (...args: unknown[]) {
          if (snaptr.handleRequest) (snaptr.handleRequest as (...a: unknown[]) => void)(...args);
          else snaptr.queue!.push(args);
        } as NonNullable<Window["snaptr"]>;
        snaptr.queue = [];
        window.snaptr = snaptr;
        script("https://sc-static.net/scevent.min.js");
      }
      window.snaptr("init", p.pixelId, {});
      break;
    }
  }
}

function pixelPageView(path: string) {
  window.dataLayer?.push({ event: "ga_page_view", page_path: path, page_location: location.href });
  for (const p of active(path)) {
    if (p.platform === "GA4")
      window.gtag?.("event", "page_view", {
        send_to: p.pixelId,
        page_location: location.href,
        page_path: path,
      });
    if (p.platform === "META") window.fbq?.("trackSingle", p.pixelId, "PageView");
  }
  // Snap and TikTok send to every pixel they loaded: once is enough
  if (active(path).some((p) => p.platform === "SNAP")) window.snaptr?.("track", "PAGE_VIEW");
  if (active(path).some((p) => p.platform === "TIKTOK")) (window.ttq?.page as (() => void) | undefined)?.();
}

const GA_EVENT = {
  VIEW_ITEM: "view_item",
  SELECT_PACKAGE: "select_item",
  BEGIN_CHECKOUT: "begin_checkout",
} as const;
const META_EVENT = {
  VIEW_ITEM: "ViewContent",
  SELECT_PACKAGE: null,
  BEGIN_CHECKOUT: "InitiateCheckout",
} as const;
const TIKTOK_EVENT = {
  VIEW_ITEM: "ViewContent",
  SELECT_PACKAGE: "ClickButton",
  BEGIN_CHECKOUT: "InitiateCheckout",
} as const;
const SNAP_EVENT = {
  VIEW_ITEM: "VIEW_CONTENT",
  SELECT_PACKAGE: null,
  BEGIN_CHECKOUT: "START_CHECKOUT",
} as const;

function pixelEvent(e: TrackEvent, path: string) {
  const item = e.productSlug ?? ("packageId" in e ? e.packageId : "");
  const value = e.value;
  const money = value != null ? { value, currency: "EGP" } : {};
  window.dataLayer?.push({
    event: GA_EVENT[e.type],
    ecommerce: { ...money, items: [{ item_id: item, item_name: "name" in e ? e.name : undefined }] },
  });
  for (const p of active(path)) {
    if (p.platform === "GA4")
      window.gtag?.("event", GA_EVENT[e.type], { send_to: p.pixelId, ...money, items: [{ item_id: item }] });
    if (p.platform === "META" && META_EVENT[e.type]) {
      window.fbq?.("trackSingle", p.pixelId, META_EVENT[e.type], {
        ...money,
        content_ids: [item],
        content_type: "product",
      });
    }
  }
  if (SNAP_EVENT[e.type] && active(path).some((p) => p.platform === "SNAP"))
    window.snaptr?.("track", SNAP_EVENT[e.type], {
      item_ids: [item],
      ...(value != null && { price: value, currency: "EGP" }),
    });
  const tiktok = TIKTOK_EVENT[e.type];
  if (active(path).some((p) => p.platform === "TIKTOK")) {
    (window.ttq?.track as ((n: string, d: unknown) => void) | undefined)?.(tiktok, {
      ...money,
      contents: [{ content_id: item, content_type: "product" }],
    });
  }
}

export type PaidOrder = {
  id: string;
  number: number;
  productId: string | null;
  productSlug: string | null;
  kind?: ProductKind;
  value: number;
  currency: string;
  quantity: number;
};

const WAITING_KEY = "ga_purchase_waiting";

/**
 * A paid order, for the browser pixels (the server already sent it to Meta, TikTok and GA4 with the same id, so it
 * counts once). The order page shows gift card codes, so no ad script runs there: the purchase waits for the next
 * public page. Each order once per browser.
 */
export const trackPurchase = (o: PaidOrder) =>
  safely(() => {
    const key = `ga_purchase_${o.id}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
    localStorage.setItem(WAITING_KEY, JSON.stringify(o));
  });

function sendWaitingPurchase() {
  const raw = localStorage.getItem(WAITING_KEY);
  if (!raw) return;
  localStorage.removeItem(WAITING_KEY);
  const o = JSON.parse(raw) as PaidOrder;
  // A pixel set for one product counts that product's sales, whichever page the shopper is on now
  sendPurchase(o, o.productSlug ? productPath(o.kind, o.productSlug) : "/");
}

function sendPurchase(o: PaidOrder, path: string) {
  syncPixels(path);
  const eventId = `order_${o.number}`;
  const item = o.productId ?? o.id;
  const money = { value: o.value, currency: o.currency };
  window.dataLayer?.push({
    event: "purchase",
    ecommerce: {
      transaction_id: String(o.number),
      ...money,
      items: [{ item_id: item, quantity: o.quantity }],
    },
  });
  for (const p of active(path)) {
    if (p.platform === "GA4")
      window.gtag?.("event", "purchase", { send_to: p.pixelId, transaction_id: String(o.number), ...money });
    if (p.platform === "GOOGLE_ADS" && p.conversionLabel) {
      window.gtag?.("event", "conversion", {
        send_to: `${p.pixelId}/${p.conversionLabel}`,
        transaction_id: String(o.number),
        ...money,
      });
    }
    if (p.platform === "META")
      window.fbq?.(
        "trackSingle",
        p.pixelId,
        "Purchase",
        { ...money, content_ids: [item], content_type: "product" },
        { eventID: eventId },
      );
  }
  if (active(path).some((p) => p.platform === "SNAP"))
    window.snaptr?.("track", "PURCHASE", {
      price: o.value,
      currency: o.currency,
      transaction_id: String(o.number),
    });
  if (active(path).some((p) => p.platform === "TIKTOK")) {
    (window.ttq?.track as ((n: string, d: unknown, o: unknown) => void) | undefined)?.(
      "CompletePayment",
      { ...money, contents: [{ content_id: item, quantity: o.quantity }] },
      { event_id: eventId },
    );
  }
}
