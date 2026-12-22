"use client";

import { BarChart3, Package } from "lucide-react";
import { useTranslations } from "next-intl";
import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { TableEmptyState } from "@/components/shared/table/table-states";
import { TableCell, TableRow } from "@/components/ui/table";
import { useRouter } from "@/i18n/navigation";
import { useAnalyticsFormat } from "../../_lib/use-analytics-format";

const COLUMNS = [
  { headName: "Analytics.product", className: "text-start" },
  { headName: "Analytics.views" },
  { headName: "Analytics.visitors" },
  { headName: "Analytics.selects" },
  { headName: "Analytics.checkouts" },
  { headName: "Analytics.purchases" },
  { headName: "Analytics.revenue" },
  { headName: "Analytics.conversion_rate" },
];

export function ProductThumb({ imageUrl }: { imageUrl: string | null }) {
  return imageUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- our API's upload or a provider's CDN
    <img
      src={imageUrl}
      alt=""
      className="size-11 shrink-0 rounded-md object-cover ring-1 ring-border-default"
    />
  ) : (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-surface-neutral text-weaker">
      <Package className="size-5" />
    </span>
  );
}

interface ProductsAnalyticsTableProps {
  items: AnalyticsProductStat[];
  rangeQuery: string;
  searching: boolean;
}

export default function ProductsAnalyticsTable({
  items,
  rangeQuery,
  searching,
}: ProductsAnalyticsTableProps) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const router = useRouter();

  const sortItems = (["views", "purchases", "revenue", "conversion"] as const).map((s) => ({
    label: t(`sort.${s}`),
    value: s,
    translate: false as const,
  }));

  return (
    <div className="relative">
      <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
        <FilterSearch inputPlaceholder="Analytics.search_products" filterName="q" />
        <FilterSelect
          filterItems={sortItems}
          filterName="sort"
          defaultValue="views"
          placeholder={t("sort_label")}
        />
      </div>

      <TableBuilder<AnalyticsProductStat>
        tableHeadNames={COLUMNS}
        tableData={items}
        emptyState={
          <TableEmptyState
            icon={<BarChart3 />}
            title={searching ? t("products_no_match") : t("products_empty_title")}
            description={searching ? t("products_no_match_hint") : t("products_empty_description")}
          />
        }
        renderRow={(p) => (
          <TableRow
            key={p.productId}
            className="cursor-pointer"
            onClick={() => router.push(`/analytics/products/${p.productId}${rangeQuery}`)}
          >
            <TableCell className="text-start">
              <div className="flex min-w-52 items-center gap-3">
                <ProductThumb imageUrl={p.imageUrl} />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold text-strong">{f.nameOf(p)}</span>
                  <span className="text-xs text-weaker">{t(`kind.${p.kind}`)}</span>
                </div>
              </div>
            </TableCell>
            <NumCell value={f.num(p.views)} strong />
            <NumCell value={f.num(p.visitors)} />
            <NumCell value={f.num(p.selects)} />
            <NumCell value={f.num(p.checkouts)} />
            <NumCell value={f.num(p.purchases)} strong />
            <NumCell value={f.money(p.revenue)} strong />
            <NumCell value={f.rate(p.conversionRate)} />
          </TableRow>
        )}
      />
    </div>
  );
}

export function NumCell({ value, strong }: { value: string; strong?: boolean }) {
  return (
    <TableCell className="whitespace-nowrap">
      <span dir="ltr" className={strong ? "font-semibold tabular-nums text-strong" : "tabular-nums"}>
        {value}
      </span>
    </TableCell>
  );
}
