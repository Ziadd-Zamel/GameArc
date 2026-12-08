"use client";

import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { FiGlobe } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "@/i18n/navigation";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("Header");
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const switchLocale = () => {
    const query = searchParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { locale: locale === "ar" ? "en" : "ar" });
  };

  return (
    <Button variant="ghost" size="md" onClick={switchLocale} className="h-9">
      <FiGlobe />
      <span>{t("switch_language")}</span>
    </Button>
  );
}
