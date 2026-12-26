import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { apiBaseUrl } from "./src/lib/connection/config";

const isProd = process.env.NODE_ENV === "production";
const apiOrigin = process.env.API_URL ? new URL(apiBaseUrl()).origin : "http://localhost:3000";
// Our uploaded images live in Cloudflare R2, served from its public domain (the backend's R2_PUBLIC_URL)
const imagesOrigin = process.env.IMAGES_URL ? new URL(process.env.IMAGES_URL).origin : "";

// Product images come straight from the providers' CDNs. Add a provider's image host here when it's integrated.
const providerImageHosts = [
  "https://cdn.marix.cc", // FoxReload
  "https://api.galaxylink.gg", // GalaxyLink (category pictures under /uploads)
  "https://cdn.g2bulk.com", // G2Bulk
  "https://shared.akamai.steamstatic.com", // Steam games (pictures of the search results)
  "https://shared.cloudflare.steamstatic.com",
  "https://shared.steamstatic.com", // where the one above now redirects
];

// The dashboard only talks to our own API, so the CSP can stay tight.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  // Our uploads come from R2 (or the API origin in development, before R2 is set up)
  `img-src 'self' data: blob: ${apiOrigin} ${imagesOrigin} ${providerImageHosts.join(" ")}`,
  "font-src 'self' data: https://fonts.gstatic.com",
  `connect-src 'self' ${apiOrigin}${isProd ? "" : " ws: wss:"}`,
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
  {
    key: "Permissions-Policy",
    value: "geolocation=(), microphone=(), camera=()",
  },
  // Admin pages are never indexed
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  // A small self-contained server for the Docker image (frontend/Dockerfile)
  output: "standalone",
  poweredByHeader: false,
  // The dev badge sat on top of the header controls; compile and runtime errors still show
  devIndicators: false,
  experimental: {
    // Image uploads go through a server action: the API takes up to 2 MB, plus room for the form encoding
    serverActions: { bodySizeLimit: "3mb" },
    optimizePackageImports: ["react-icons", "lucide-react", "date-fns", "framer-motion"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
