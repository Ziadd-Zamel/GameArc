import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { apiBaseUrl } from "./src/lib/connection/config";

/*
 * Build-time settings (Dockerfile build args; a change needs a redeploy). None is a secret, and none is put in
 * browser code: the store has no NEXT_PUBLIC_* variable.
 *   IMAGES_URL      uploaded images: the backend's R2_PUBLIC_URL (empty = only this app's own images)
 */
const isProd = process.env.NODE_ENV === "production";
if (process.env.API_URL) apiBaseUrl(); // stops at once when it is the Production API
const imagesUrl = process.env.IMAGES_URL ? new URL(process.env.IMAGES_URL) : null;

/*
 * The ad and analytics pixels the dashboard can switch on (src/lib/tracking/client.ts): only these platforms' own
 * addresses, and the browser contacts them only after the shopper accepts ad cookies.
 */
const pixelScripts =
  "https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://connect.facebook.net https://analytics.tiktok.com https://sc-static.net";
const pixelHosts =
  "https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://www.google.com https://www.google.com.eg https://www.googleadservices.com https://*.doubleclick.net https://www.facebook.com https://connect.facebook.net https://analytics.tiktok.com https://*.snapchat.com";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${pixelScripts}${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${pixelHosts}${imagesUrl ? ` ${imagesUrl.origin}` : ""}`,
  "font-src 'self' data:",
  // The store calls the API from its own server, never from the browser
  `connect-src 'self' ${pixelHosts}${isProd ? "" : " ws: wss:"}`,
  "frame-src https://www.googletagmanager.com https://td.doubleclick.net https://*.snapchat.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(), microphone=(), camera=()" },
  ...(isProd
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig: NextConfig = {
  // A small self-contained server for the Docker image (frontend-store/Dockerfile)
  output: "standalone",
  poweredByHeader: false,
  // The title, canonical and language links always arrive inside <head>: Google ignores a canonical it finds in the
  // body. The pages wait for the same data anyway, so nothing gets slower
  htmlLimitedBots: /.*/,
  images: {
    // 60 is for the walls of pictures behind a banner
    qualities: [60, 75],
    // Next's own widths plus 320 and 480: without them a phone's product pictures jump to 384 and 640
    imageSizes: [32, 48, 64, 96, 128, 256, 320, 384, 480],
    remotePatterns: imagesUrl
      ? [{ protocol: imagesUrl.protocol === "http:" ? "http" : "https", hostname: imagesUrl.hostname }]
      : [],
  },
  // Browsers and crawlers ask for this address on their own
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/brand/favicon.png", permanent: true },
      // The category pages are gone: old links and search results land on the page that has their products
      {
        source: "/:locale(ar|en)/categories/gift-cards",
        destination: "/:locale/gift-cards",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/categories/steam-games",
        destination: "/:locale/gift-games",
        permanent: true,
      },
      // Its only product is a gift card
      { source: "/:locale(ar|en)/categories/casual", destination: "/:locale/gift-cards", permanent: true },
      { source: "/:locale(ar|en)/categories/:slug*", destination: "/:locale/top-ups", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The reset link carries its token in the address: never send it on as a Referer
      { source: "/:locale/reset-password", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};

export default createNextIntlPlugin({
  requestConfig: "./src/i18n/request.ts",
  // The texts are prepared during the build, so the browser does not carry the message reader (then `t.raw` is not available)
  experimental: { messages: { path: "./messages", format: "json", locales: "infer", precompile: true } },
})(nextConfig);
