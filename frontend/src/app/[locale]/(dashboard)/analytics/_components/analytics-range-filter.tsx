"use client";

import { useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import FilterDateRange from "@/components/shared/filters/filter-date-range";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ANALYTICS_PRESETS } from "@/lib/utils/analytics-range";

/** Preset ranges (today, 7, 30, 90 days) plus a custom range from the calendar */
export default function AnalyticsRangeFilter({ preset }: { preset: AnalyticsRangePreset }) {
  const t = useTranslations("Analytics");

  const [, setQuery] = useQueryStates(
    {
      range: parseAsString,
      date_from: parseAsString,
      date_to: parseAsString,
      page: parseAsString,
      per_page: parseAsString,
    },
    { shallow: false, history: "push", scroll: false },
  );

  const choose = (next: string) => {
    if (next === "custom") return;
    void setQuery({
      range: next === "30d" ? null : next,
      date_from: null,
      date_to: null,
      page: null,
      per_page: null,
    });
  };

  return (
    <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
      <Select value={preset} onValueChange={choose}>
        <SelectTrigger size="dashboard" className="w-full sm:w-44" aria-label={t("range_label")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ANALYTICS_PRESETS.map((p) => (
            <SelectItem key={p} value={p}>
              {t(`range.${p}`)}
            </SelectItem>
          ))}
          {preset === "custom" ? <SelectItem value="custom">{t("range.custom")}</SelectItem> : null}
        </SelectContent>
      </Select>
      <FilterDateRange className="sm:w-60" />
    </div>
  );
}
