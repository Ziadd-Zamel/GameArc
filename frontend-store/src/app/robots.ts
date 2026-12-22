import type { MetadataRoute } from "next";
import { storeUrl } from "@/config/site";

/**
 * /robots.txt: the store is open to search engines and points them at the sitemap. The private pages (checkout,
 * orders, account) are noindex already; blocking them too saves crawl time.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/*/checkout", "/*/orders/", "/*/account"],
    },
    sitemap: `${storeUrl}/sitemap.xml`,
    host: storeUrl,
  };
}
