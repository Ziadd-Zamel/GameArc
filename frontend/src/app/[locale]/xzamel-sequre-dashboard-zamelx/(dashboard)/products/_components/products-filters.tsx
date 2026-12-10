"use client";

import { useLocale, useTranslations } from "next-intl";
import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";

// Status filter options (URL param: status)
const STATUS_ITEMS = [
  { label: "Products.all_statuses", value: "all" },
  { label: "Products.active", value: "active" },
  { label: "Products.inactive", value: "inactive" },
];

// Kind filter options (URL param: kind)
const KIND_ITEMS = [
  { label: "Products.all_kinds", value: "all" },
  { label: "Products.kinds.TOPUP", value: "TOPUP" },
  { label: "Products.kinds.GIFT_CARD", value: "GIFT_CARD" },
];

export default function ProductsFilters({
  categories,
}: {
  categories: CategoryListItem[];
}) {
  const t = useTranslations("Products");
  const locale = useLocale();

  // Category filter options (URL param: category)
  const categoryItems = [
    { label: "Products.all_categories", value: "all" },
    ...categories.map((c) => ({
      label: locale === "ar" ? c.nameAr : c.nameEn,
      value: c.id,
      translate: false,
    })),
  ];

  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSearch
        inputPlaceholder="Products.search_placeholder"
        filterName="search"
      />
      <FilterSelect
        filterItems={categoryItems}
        filterName="category"
        placeholder={t("category")}
      />
      <FilterSelect
        filterItems={KIND_ITEMS}
        filterName="kind"
        placeholder={t("kind")}
      />
      <FilterSelect
        filterItems={STATUS_ITEMS}
        filterName="status"
        placeholder={t("status")}
      />
    </div>
  );
}
