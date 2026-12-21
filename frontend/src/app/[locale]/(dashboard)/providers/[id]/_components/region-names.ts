import "server-only";

import * as FLAGS from "country-flag-icons/string/3x2";
import { getLocale, getTranslations } from "next-intl/server";

/** Multi-country areas providers use instead of a country code */
const AREAS = new Set([
  "WW",
  "GLB",
  "ROW",
  "EU",
  "CIS",
  "LATAM",
  "NA",
  "AS",
  "EMEA",
  "MENA",
  "APAC",
  "AMER",
  "SEA",
  "OTH",
  "UNKNOWN",
]);

const flags = FLAGS as unknown as Record<string, string | undefined>;

/**
 * Names and flags regions in the dashboard's language: "الولايات المتحدة" + 🇺🇸 for US, "Europe" + 🇪🇺 for EU…
 * Server-only on purpose:
 * - browsers and Node ship different country-name data, so naming on both sides breaks hydration;
 * - only the flags on the page are sent (as data URLs), not the whole flag set to every browser.
 */
export async function getRegionLabeler() {
  const locale = await getLocale();
  const t = await getTranslations("Providers.areas");
  const countries = new Intl.DisplayNames([locale], { type: "region" });

  const nameOf = (code: string | null, providerName: string | null) => {
    if (code && AREAS.has(code)) return t(code);
    if (code && /^[A-Z]{2}$/.test(code)) {
      try {
        const name = countries.of(code);
        if (name && name !== code) return name;
      } catch {
        // Not a code Intl knows: fall through
      }
    }
    return providerName ?? code ?? "";
  };

  const flagOf = (code: string | null) => {
    // Some area codes are also country codes (NA = Namibia, AS = American Samoa): only the EU has its own flag
    if (!code || (AREAS.has(code) && code !== "EU")) return null;
    const svg = flags[code];
    return svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : null;
  };

  return (code: string | null, providerName: string | null) => ({
    name: nameOf(code, providerName),
    flag: flagOf(code),
  });
}
