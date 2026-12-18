import type { MetadataRoute } from "next";
import { storeUrl } from "@/config/site";

/** /robots.txt: the store is open to search engines and points them at the sitemap */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: `${storeUrl}/sitemap.xml`,
    host: storeUrl,
  };
}
