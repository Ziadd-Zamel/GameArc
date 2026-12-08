import "server-only";

import * as FLAGS from "country-flag-icons/string/3x2";

const flags = FLAGS as unknown as Record<string, string | undefined>;

/** Area codes that are also a country's code: NA = North America (not Namibia), AS = Asia (not American Samoa) */
const AREA_CODES = new Set(["NA", "AS", "WW"]);

/**
 * The flag of a region code as an SVG data URL, or null for areas without one (WW, MENA, LATAM…).
 * Server-only so only the flags on the page reach the browser, not the whole flag set.
 */
export function regionFlag(code: string): string | null {
  // Only 2-letter codes are countries (EU is the one area with its own flag)
  if (!/^[A-Z]{2}$/.test(code) || AREA_CODES.has(code)) return null;
  const svg = flags[code];
  return svg
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    : null;
}

export function withFlag<T extends { code: string }>(
  region: T,
): T & { flag: string | null } {
  return { ...region, flag: regionFlag(region.code) };
}
