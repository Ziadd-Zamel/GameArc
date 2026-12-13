import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/*
 * Build-time settings (Dockerfile build args; a change needs a redeploy). None is a secret, and none is put in
 * browser code: the store has no NEXT_PUBLIC_* variable.
 *   IMAGES_URL      uploaded images: the backend's R2_PUBLIC_URL (empty = only this app's own images)
 *   STORE_INDEXING  "on" lets search engines index the store; anything else keeps it out (until launch)
 */
const isProd = process.env.NODE_ENV === "production";
const imagesUrl = process.env.IMAGES_URL ? new URL(process.env.IMAGES_URL) : null;
const allowIndexing = process.env.STORE_INDEXING === "on";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${imagesUrl ? ` ${imagesUrl.origin}` : ""}`,
  "font-src 'self' data:",
  // The store calls the API from its own server, never from the browser
  `connect-src 'self'${isProd ? "" : " ws: wss:"}`,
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
  ...(allowIndexing ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
];

const nextConfig: NextConfig = {
  // A small self-contained server for the Docker image (frontend-store/Dockerfile)
  output: "standalone",
  poweredByHeader: false,
  images: {
    remotePatterns: imagesUrl
      ? [{ protocol: imagesUrl.protocol === "http:" ? "http" : "https", hostname: imagesUrl.hostname }]
      : [],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
