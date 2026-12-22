"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";

/** Number, money (EGP), rate and duration formatting shared by the analytics pages */
export function useAnalyticsFormat() {
  const format = useFormatter();
  const locale = useLocale();
  const t = useTranslations("Analytics");

  const num = (n: number) => format.number(n ?? 0);
  const money = (n: number) =>
    format.number(n ?? 0, { style: "currency", currency: "EGP", maximumFractionDigits: 2 });
  /** The API sends conversion rates as a percent (2.5 = 2.5%) */
  const rate = (pct: number) =>
    format.number((pct ?? 0) / 100, { style: "percent", maximumFractionDigits: 1 });
  /** A share of a whole, e.g. one step of the funnel */
  const share = (part: number, whole: number) =>
    format.number(whole > 0 ? part / whole : 0, { style: "percent", maximumFractionDigits: 1 });
  const duration = (sec: number) => {
    const s = Math.max(0, Math.round(sec ?? 0));
    if (s < 60) return t("duration_sec", { s });
    const m = Math.floor(s / 60);
    if (m < 60) return t("duration_min", { m, s: s % 60 });
    return t("duration_hour", { h: Math.floor(m / 60), m: m % 60 });
  };
  const day = (date: string) =>
    format.dateTime(new Date(`${date}T12:00:00Z`), { day: "numeric", month: "short", timeZone: "UTC" });
  const nameOf = (item: { nameEn: string; nameAr: string }) => (locale === "ar" ? item.nameAr : item.nameEn);
  const sourceLabel = (source: string | null | undefined) =>
    !source || source === "direct" ? t("source_direct") : source;
  const deviceLabel = (device: string | null | undefined) =>
    device === "mobile" || device === "tablet" || device === "desktop"
      ? t(`device.${device}`)
      : t("device.unknown");

  return { num, money, rate, share, duration, day, nameOf, sourceLabel, deviceLabel, format, locale };
}
