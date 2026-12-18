"use client";

import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";
import { useTranslations } from "next-intl";

const AREAS: ActivityArea[] = [
  "ORDER",
  "PAYMENT",
  "PROVIDER",
  "CATALOG",
  "CUSTOMER",
  "STORE",
  "SETTINGS",
  "ACCOUNT",
];
const LEVELS: ActivityLevel[] = ["INFO", "WARNING", "ERROR"];

export function ActivityFilters() {
  const t = useTranslations("Activity");
  const areaItems = [
    { label: "Activity.all_areas", value: "all" },
    ...AREAS.map((a) => ({ label: t(`area.${a}`), value: a, translate: false as const })),
  ];
  const levelItems = [
    { label: "Activity.all_levels", value: "all" },
    ...LEVELS.map((l) => ({ label: t(`level.${l}`), value: l, translate: false as const })),
  ];
  const byItems = [
    { label: "Activity.everyone", value: "all" },
    { label: "Activity.by_person", value: "person" },
    { label: "Activity.by_system", value: "system" },
  ];

  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSearch inputPlaceholder="Activity.search_placeholder" filterName="search" />
      <FilterSelect filterItems={areaItems} filterName="area" placeholder={t("area_label")} />
      <FilterSelect filterItems={levelItems} filterName="level" placeholder={t("level_label")} />
      <FilterSelect filterItems={byItems} filterName="by" placeholder={t("by_label")} />
    </div>
  );
}
