"use client";

import { useTranslations } from "next-intl";
import FilterSelect from "@/components/shared/filters/filter-select";

// Status filter options (URL param: status)
const STATUS_ITEMS = [
  { label: "Avatars.all_statuses", value: "all" },
  { label: "Avatars.active", value: "active" },
  { label: "Avatars.inactive", value: "inactive" },
];

export default function AvatarsFilters() {
  const t = useTranslations("Avatars");

  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSelect
        filterItems={STATUS_ITEMS}
        filterName="status"
        placeholder={t("status")}
      />
    </div>
  );
}
