import type { MetadataRoute } from "next";
import { allowIndexing } from "@/config/site";

/** /robots.txt: everything closed to crawlers until launch (STORE_INDEXING=on opens it) */
export default function robots(): MetadataRoute.Robots {
  return { rules: allowIndexing ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" } };
}
