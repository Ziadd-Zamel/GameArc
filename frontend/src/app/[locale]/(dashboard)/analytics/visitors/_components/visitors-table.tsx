"use client";

import { Monitor, Repeat, Smartphone, Tablet, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import FilterSelect from "@/components/shared/filters/filter-select";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { TableEmptyState } from "@/components/shared/table/table-states";
import { TableCell, TableRow } from "@/components/ui/table";
import { useRouter } from "@/i18n/navigation";
import { useAnalyticsFormat } from "../../_lib/use-analytics-format";
import { OutcomeBadges } from "./outcome-badges";

const COLUMNS = [
  { headName: "Analytics.time" },
  { headName: "Analytics.duration" },
  { headName: "Analytics.device_label" },
  { headName: "Analytics.source" },
  { headName: "Analytics.landing_page", className: "text-start" },
  { headName: "Analytics.products_seen", className: "text-start" },
  { headName: "Analytics.outcome" },
  { headName: "Analytics.revenue" },
];

export const DEVICE_ICON = { mobile: Smartphone, tablet: Tablet, desktop: Monitor } as const;

interface VisitorsTableProps {
  sessions: AnalyticsSessionRow[];
  total: number;
  pagination: { currentPage: number; limit: number };
  products: PixelPathOption[];
  rangeQuery: string;
  filtered: boolean;
}

export default function VisitorsTable({
  sessions,
  total,
  pagination,
  products,
  rangeQuery,
  filtered,
}: VisitorsTableProps) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const router = useRouter();

  const outcomeItems = (["all", "checkout", "purchase", "bounce"] as const).map((o) => ({
    label: t(`outcomes.${o}`),
    value: o,
    translate: false as const,
  }));
  const productItems = [
    { label: t("all_products"), value: "all", translate: false as const },
    ...products.map((p) => ({ label: f.nameOf(p), value: p.id, translate: false as const })),
  ];

  return (
    <div className="relative">
      <div className="flex w-full flex-col flex-wrap items-stretch gap-3 py-4 sm:flex-row sm:items-center">
        <FilterSelect filterItems={outcomeItems} filterName="outcome" placeholder={t("outcome")} />
        <FilterSelect
          filterItems={productItems}
          filterName="product"
          placeholder={t("product")}
          className="sm:max-w-60"
        />
        <span className="text-sm text-weaker sm:ms-auto">{t("sessions_count", { count: total })}</span>
      </div>

      <TableBuilder<AnalyticsSessionRow>
        tableHeadNames={COLUMNS}
        tableData={sessions}
        pagination={total > pagination.limit ? pagination : undefined}
        totalPages={Math.max(1, Math.ceil(total / pagination.limit))}
        emptyState={
          <TableEmptyState
            icon={<Users />}
            title={filtered ? t("sessions_no_match") : t("sessions_empty_title")}
            description={filtered ? t("sessions_no_match_hint") : t("sessions_empty_description")}
          />
        }
        renderRow={(s) => {
          const DeviceIcon = DEVICE_ICON[s.device as keyof typeof DEVICE_ICON] ?? Monitor;
          return (
            <TableRow
              key={s.sessionId}
              className="cursor-pointer"
              onClick={() =>
                router.push(`/analytics/visitors/${encodeURIComponent(s.sessionId)}${rangeQuery}`)
              }
            >
              <TableCell className="whitespace-nowrap text-sm">
                <div className="flex flex-col items-center gap-0.5">
                  <span>
                    {f.format.dateTime(new Date(s.startedAt), { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                  {s.returning ? (
                    <span className="flex items-center gap-1 text-xs text-brand-primary">
                      <Repeat className="size-3" />
                      {t("returning")}
                    </span>
                  ) : (
                    <span className="text-xs text-weaker">{t("new_visitor")}</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                <div className="flex flex-col items-center gap-0.5">
                  <span>{f.duration(s.durationSec)}</span>
                  <span className="text-xs text-weaker">{t("pages_count", { count: s.pages })}</span>
                </div>
              </TableCell>
              <TableCell>
                <span className="flex items-center justify-center gap-1.5 text-sm">
                  <DeviceIcon className="size-4 text-weaker" />
                  {f.deviceLabel(s.device)}
                </span>
              </TableCell>
              <TableCell className="text-sm">
                <span dir={s.source && s.source !== "direct" ? "ltr" : undefined}>
                  {f.sourceLabel(s.source)}
                </span>
              </TableCell>
              <TableCell className="text-start">
                <span
                  dir="ltr"
                  className="inline-block max-w-52 truncate align-middle text-sm text-weak"
                  title={s.landingPath}
                >
                  {s.landingPath}
                </span>
              </TableCell>
              <TableCell className="text-start">
                {s.products.length === 0 ? (
                  <span className="text-sm text-weaker">—</span>
                ) : (
                  <div className="flex max-w-60 flex-col items-start gap-0.5 text-sm">
                    {s.products.slice(0, 2).map((p) => (
                      <span key={p.id} className="max-w-full truncate font-medium text-strong">
                        {f.nameOf(p)}
                      </span>
                    ))}
                    {s.products.length > 2 ? (
                      <span className="text-xs text-weaker">
                        {t("more_products", { count: s.products.length - 2 })}
                      </span>
                    ) : null}
                  </div>
                )}
              </TableCell>
              <TableCell>
                <OutcomeBadges session={s} />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {s.revenue > 0 ? (
                  <span dir="ltr" className="font-semibold tabular-nums text-strong">
                    {f.money(s.revenue)}
                  </span>
                ) : (
                  <span className="text-weaker">—</span>
                )}
              </TableCell>
            </TableRow>
          );
        }}
      />
    </div>
  );
}
