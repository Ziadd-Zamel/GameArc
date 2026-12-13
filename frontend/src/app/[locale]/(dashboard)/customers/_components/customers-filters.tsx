"use client";

import { useLocale, useTranslations } from "next-intl";
import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";
import { zoneFlag, zoneName } from "@/components/shared/zone-with-flag";

const STATUS_ITEMS = [
  { label: "Customers.all_statuses", value: "all" },
  { label: "Customers.active", value: "active" },
  { label: "Customers.blocked", value: "blocked" },
];

export function CustomersFilters({ zones }: { zones: Zone[] }) {
  const t = useTranslations("Customers");
  const locale = useLocale();

  const zoneItems = [
    { label: "Customers.all_zones", value: "all" },
    ...zones.map((zone) => ({
      label: zoneName(zone, locale),
      value: zone.id,
      image: zoneFlag(zone),
      translate: false as const,
    })),
  ];

  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSearch
        inputPlaceholder="Customers.search_placeholder"
        filterName="search"
      />
      <FilterSelect
        filterItems={zoneItems}
        filterName="zone_id"
        placeholder={t("zone")}
      />
      <FilterSelect
        filterItems={STATUS_ITEMS}
        filterName="status"
        placeholder={t("status")}
      />
    </div>
  );
}
