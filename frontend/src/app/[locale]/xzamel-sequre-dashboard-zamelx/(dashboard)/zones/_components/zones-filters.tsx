"use client";

import { useTranslations } from "next-intl";
import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";

// Status filter options (URL param: status)
const STATUS_ITEMS = [
  { label: "Zones.all_statuses", value: "all" },
  { label: "Zones.active", value: "active" },
  { label: "Zones.inactive", value: "inactive" },
];

export default function ZonesFilters() {
  const t = useTranslations("Zones");

  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSearch
        inputPlaceholder="Zones.search_placeholder"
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
