"use client";

import FilterSearch from "@/components/shared/filters/filter-search";

export default function CatalogFilters() {
  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSearch inputPlaceholder="Providers.search_placeholder" filterName="search" />
    </div>
  );
}
