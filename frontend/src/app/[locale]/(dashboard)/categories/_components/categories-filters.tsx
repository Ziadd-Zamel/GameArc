"use client";

import { useTranslations } from "next-intl";
import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";

// Status filter options (URL param: status)
const STATUS_ITEMS = [
  { label: "Categories.all_statuses", value: "all" },
  { label: "Categories.active", value: "active" },
  { label: "Categories.inactive", value: "inactive" },
];

export default function CategoriesFilters() {
  const t = useTranslations("Categories");

  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSearch
        inputPlaceholder="Categories.search_placeholder"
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
