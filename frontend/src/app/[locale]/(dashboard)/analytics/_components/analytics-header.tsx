"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import PageHeader, { type PageHeaderBreadcrumb } from "@/components/shared/page-header";
import AnalyticsRangeFilter from "./analytics-range-filter";

/** Page title, the range being shown in words, and the range filter */
export default function AnalyticsHeader({
  title,
  range,
  breadcrumbs,
  extra,
}: {
  title: string;
  range: AnalyticsRange & { preset: AnalyticsRangePreset };
  breadcrumbs?: PageHeaderBreadcrumb[];
  /** Shown under the breadcrumbs (detail pages) */
  extra?: ReactNode;
}) {
  const t = useTranslations("Analytics");
  const format = useFormatter();
  const day = (d: string) =>
    format.dateTime(new Date(`${d}T12:00:00Z`), { dateStyle: "medium", timeZone: "UTC" });
  const description =
    range.from === range.to
      ? t("range_one_day", { day: day(range.from) })
      : t("range_between", { from: day(range.from), to: day(range.to) });

  if (breadcrumbs) {
    return (
      <div className="flex flex-col gap-4 rounded-xl bg-surface-raised p-3 py-4 sm:py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <PageHeader breadcrumbs={breadcrumbs} variant="transparent" className="w-auto" />
          <AnalyticsRangeFilter preset={range.preset} />
        </div>
        {extra}
        <p className="text-sm font-medium text-weaker">{description}</p>
      </div>
    );
  }

  return (
    <PageHeader
      title={title}
      description={description}
      action={<AnalyticsRangeFilter preset={range.preset} />}
    />
  );
}
