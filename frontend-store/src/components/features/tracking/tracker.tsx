"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { productSlugOf } from "@/lib/utils/product-path";
import { initTracking, track, trackPage, type StorePixel } from "@/lib/tracking/client";

/*
 * Mounted once in the store layout. Starts the visit log, logs each page (client navigations too) and, for product
 * pages, the product view. Everything it sends or loads waits until the page has loaded. Renders nothing.
 */
export default function Tracker({ pixels }: { pixels: StorePixel[] }) {
  const locale = useLocale();
  const pathname = usePathname();
  const started = React.useRef(false);
  const logged = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (started.current) return;
    started.current = true;
    initTracking({ pixels, locale });
  }, [pixels, locale]);

  React.useEffect(() => {
    // Once per page, though development runs effects twice
    if (logged.current === pathname) return;
    logged.current = pathname;
    trackPage(location.pathname);
    const product = productSlugOf(pathname);
    if (product) track({ type: "VIEW_ITEM", productSlug: decodeURIComponent(product) });
  }, [pathname]);

  return null;
}
