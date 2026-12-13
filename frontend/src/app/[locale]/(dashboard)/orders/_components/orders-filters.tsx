"use client";

import { useTranslations } from "next-intl";
import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";
import { ORDER_STATUS_VALUES } from "./order-statuses";

const TEST_ITEMS = [
  { label: "Orders.all_orders", value: "all" },
  { label: "Orders.real_orders", value: "false" },
  { label: "Orders.test_orders", value: "true" },
];

export function OrdersFilters({ counts }: { counts: OrdersPage["counts"] }) {
  const t = useTranslations("Orders");

  const statusItems = [
    { label: "Orders.all_statuses", value: "all" },
    ...ORDER_STATUS_VALUES.map((status) => ({
      label: `${t(`status.${status}`)} (${counts[status] ?? 0})`,
      value: status,
      translate: false as const,
    })),
  ];

  return (
    <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
      <FilterSearch inputPlaceholder="Orders.search_placeholder" filterName="search" />
      <FilterSelect filterItems={statusItems} filterName="status" placeholder={t("status_label")} />
      <FilterSelect filterItems={TEST_ITEMS} filterName="test" placeholder={t("type")} />
    </div>
  );
}
