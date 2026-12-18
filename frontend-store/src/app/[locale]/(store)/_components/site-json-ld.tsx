import { getLocale } from "next-intl/server";

import { getPublicSettings } from "@/lib/api/settings.api";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/meta/json-ld/schema";
import { storeContact } from "@/lib/store-contact";

/** Store-wide structured data, written once by the store layout: the store (OnlineStore) and the website. */
export default async function SiteJsonLd() {
  // Locale
  const locale = await getLocale();

  // Store settings (names, contacts and social links; the fallbacks when the dashboard is empty)
  const result = await getPublicSettings();
  const settings = result.ok ? result.data : null;
  // The API sends the name in this page's language only; the other one is the built-in name
  const names = {
    en: "GameArc",
    ar: "جيم آرك",
    ...(settings?.storeName ? { [locale === "ar" ? "ar" : "en"]: settings.storeName } : {}),
  };

  // Structured data
  const graph = [
    buildOrganizationJsonLd(locale, storeContact(settings), names),
    buildWebSiteJsonLd(locale, locale === "ar" ? names.ar : names.en),
  ];

  return <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />;
}
