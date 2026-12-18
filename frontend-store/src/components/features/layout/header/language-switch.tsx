"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";

/* Switches between Arabic and English on the same page. Phones show the short label. */
export default function LanguageSwitch() {
  const t = useTranslations("Store.footer");
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";
  return (
    <Link
      href={pathname}
      locale={other}
      lang={other}
      aria-label={t("language")}
      className="inline-flex h-7 flex-none items-center gap-1.5 rounded-full px-2 text-[12px] font-bold whitespace-nowrap text-white/85 no-underline outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-lime sm:h-8 sm:px-3 sm:text-[13px]"
    >
      <Globe aria-hidden className="size-3.5 sm:size-4" />
      <span className="xl:hidden">{other === "en" ? "EN" : "ع"}</span>
      <span className="hidden xl:inline">{t("language")}</span>
    </Link>
  );
}
