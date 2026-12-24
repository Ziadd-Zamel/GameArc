"use client";

import type { MouseEvent } from "react";
import { useLocale } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";

/** The link to this page in the other language. A click keeps the address's query (filters, search, the checkout's product) */
export function useLanguageLink() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const other = locale === "ar" ? "en" : "ar";
  const onClick = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !window.location.search) return;
    e.preventDefault();
    router.push(pathname + window.location.search, { locale: other });
  };
  return { other, link: { href: pathname, locale: other, lang: other, onClick } } as const;
}
