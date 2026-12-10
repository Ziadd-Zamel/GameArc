"use client";

import { useTranslations } from "next-intl";
import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";

// Status filter options (URL param: status)
const STATUS_ITEMS = [
  { label: "Regions.all_statuses", value: "all" },
  { label: "Regions.active", value: "active" },
  { label: "Regions.inactive", value: "inactive" },
];

export default function RegionsFilters() {
  const t = useTranslations("Regions");

  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSearch
        inputPlaceholder="Regions.search_placeholder"
        filterName="search"
      />
      <FilterSelect
        filterItems={STATUS_ITEMS}
        filterName="status"
        placeholder={t("status")}
      />
    </div>
  );
}
