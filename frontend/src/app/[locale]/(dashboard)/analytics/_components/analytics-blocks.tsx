"use client";

import { ChevronDown, Globe2, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { SectionCard } from "@/components/shared/section-card";
import { cn } from "@/lib/utils/cn";
import { useAnalyticsFormat } from "../_lib/use-analytics-format";

// ── KPI tile ────────────────────────────────────────────────────────────

export function StatTile({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-surface-raised p-4">
      <span className="flex items-center gap-1.5 text-sm text-weak">
        {Icon ? <Icon className="size-4 shrink-0 text-weaker" /> : null}
        <span className="truncate">{label}</span>
      </span>
      <span
        dir="auto"
        className="truncate text-left text-xl font-bold tabular-nums text-strong rtl:text-right sm:text-2xl"
      >
        {value}
      </span>
      {sub ? <span className="text-xs text-weaker">{sub}</span> : null}
    </div>
  );
}

// ── Daily chart ─────────────────────────────────────────────────────────

type Metric = "traffic" | "purchases" | "revenue";

/** Bars per day: visitors over page views (a product's own views on its page), purchases, or revenue. Hover or tap a day to read it. */
export function DailyChart({
  daily,
  visitors,
  views = "pageViews",
}: {
  daily: AnalyticsDailyPoint[];
  /** The range's distinct visitors: adding up days would count someone who came back twice */
  visitors: number;
  views?: "pageViews" | "productViews";
}) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const [metric, setMetric] = useState<Metric>("traffic");
  const [active, setActive] = useState<number | null>(null);

  const value = (d: AnalyticsDailyPoint) =>
    metric === "traffic" ? d[views] : metric === "purchases" ? d.purchases : d.revenue;
  const max = Math.max(1, ...daily.map(value));
  const shown = active !== null ? daily[active] : null;
  const total = daily.reduce(
    (acc, d) => ({
      visitors,
      views: acc.views + d[views],
      purchases: acc.purchases + d.purchases,
      revenue: acc.revenue + d.revenue,
    }),
    { visitors, views: 0, purchases: 0, revenue: 0 },
  );
  const readout = shown ? { ...shown, views: shown[views] } : total;
  const empty = daily.every((d) => d[views] === 0 && d.purchases === 0 && d.revenue === 0);
  const middle = Math.floor((daily.length - 1) / 2);

  return (
    <SectionCard title={t("daily_title")}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full gap-1 rounded-xl bg-surface-neutral p-1 sm:w-fit">
            {(["traffic", "purchases", "revenue"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetric(m)}
                className={cn(
                  "h-8 flex-1 rounded-lg px-3 text-sm font-medium text-weak transition-colors sm:flex-none",
                  metric === m
                    ? "bg-surface-raised font-semibold text-strong shadow-sm"
                    : "hover:text-strong",
                )}
              >
                {t(`metric.${m}`)}
              </button>
            ))}
          </div>

          {/* Readout: the hovered day, or the whole range */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="font-semibold text-strong">{shown ? f.day(shown.date) : t("whole_range")}</span>
            {metric === "traffic" ? (
              <>
                <Legend
                  className="bg-brand-primary-strong"
                  label={t("visitors")}
                  value={f.num(readout.visitors)}
                />
                <Legend
                  className="bg-brand-primary-weaker"
                  label={t(views === "productViews" ? "product_views" : "page_views")}
                  value={f.num(readout.views)}
                />
              </>
            ) : metric === "purchases" ? (
              <Legend className="bg-success-strong" label={t("purchases")} value={f.num(readout.purchases)} />
            ) : (
              <Legend className="bg-warning-strong" label={t("revenue")} value={f.money(readout.revenue)} />
            )}
          </div>
        </div>

        {empty ? (
          <p className="rounded-xl bg-surface-neutral px-4 py-10 text-center text-sm text-weaker">
            {t("chart_empty")}
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-stretch gap-2">
              <span dir="ltr" className="w-10 shrink-0 text-center text-[11px] tabular-nums text-weaker">
                {metric === "revenue" ? f.format.number(max, { notation: "compact" }) : f.num(max)}
              </span>
              <div
                className="flex h-48 flex-1 items-end gap-px border-b border-border-default sm:h-56 sm:gap-0.5"
                onMouseLeave={() => setActive(null)}
              >
                {daily.map((d, i) => {
                  const h = (value(d) / max) * 100;
                  const vh = metric === "traffic" ? (d.visitors / max) * 100 : 0;
                  return (
                    <button
                      key={d.date}
                      type="button"
                      aria-label={f.day(d.date)}
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      className={cn(
                        "relative flex h-full min-w-0 flex-1 items-end rounded-t-sm transition-colors",
                        active === i ? "bg-surface-neutral" : "hover:bg-surface-neutral",
                      )}
                    >
                      <span
                        className={cn(
                          "w-full rounded-t-sm",
                          metric === "traffic"
                            ? "bg-brand-primary-weaker"
                            : metric === "purchases"
                              ? "bg-success-strong"
                              : "bg-warning-strong",
                        )}
                        style={{ height: `${Math.max(h, value(d) > 0 ? 2 : 0)}%` }}
                      />
                      {metric === "traffic" && d.visitors > 0 ? (
                        <span
                          className="absolute inset-x-0 bottom-0 mx-auto w-3/5 rounded-t-sm bg-brand-primary-strong"
                          style={{ height: `${Math.max(vh, 2)}%` }}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
            {daily.length > 0 ? (
              <div className="flex justify-between ps-12 text-[11px] text-weaker">
                <span>{f.day(daily[0].date)}</span>
                {daily.length > 2 ? <span>{f.day(daily[middle].date)}</span> : null}
                {daily.length > 1 ? <span>{f.day(daily[daily.length - 1].date)}</span> : null}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </SectionCard>
  );
}

function Legend({ className, label, value }: { className: string; label: string; value: string }) {
  return (
    <span className="flex items-center gap-1.5 text-weak">
      <span className={cn("size-2.5 rounded-full", className)} />
      {label}
      <span dir="ltr" className="font-semibold tabular-nums text-strong">
        {value}
      </span>
    </span>
  );
}

// ── Funnel ──────────────────────────────────────────────────────────────

export type FunnelStep = { key: string; label: string; value: number };

/** Steps from visit to purchase, each with its share of the first step and the drop from the step before */
export function FunnelCard({ steps, title }: { steps: FunnelStep[]; title?: string }) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const first = steps[0]?.value ?? 0;

  return (
    <SectionCard title={title ?? t("funnel_title")}>
      <ol className="flex flex-col gap-1">
        {steps.map((step, i) => {
          const prev = i > 0 ? steps[i - 1].value : null;
          const drop = prev !== null && prev > 0 ? Math.max(0, prev - step.value) : 0;
          return (
            <li key={step.key} className="flex flex-col gap-1">
              {prev !== null ? (
                <span className="flex items-center gap-1 ps-2 text-xs text-weaker">
                  <ChevronDown className="size-3.5" />
                  {prev > 0 ? t("funnel_drop", { pct: f.share(drop, prev) }) : t("funnel_no_drop")}
                </span>
              ) : null}
              <div className="flex flex-col gap-1.5 rounded-xl bg-surface-neutral p-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-strong">{step.label}</span>
                  <span className="flex items-center gap-2">
                    <span dir="ltr" className="font-bold tabular-nums text-strong">
                      {f.num(step.value)}
                    </span>
                    <span dir="ltr" className="w-14 text-end text-xs tabular-nums text-weaker">
                      {f.share(step.value, first)}
                    </span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-raised">
                  <div
                    className="h-full rounded-full bg-brand-primary-strong"
                    style={{
                      width: `${first > 0 ? Math.max((step.value / first) * 100, step.value > 0 ? 1 : 0) : 0}%`,
                    }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </SectionCard>
  );
}

// ── Sources ─────────────────────────────────────────────────────────────

/** Where visits came from: visitors, purchases and revenue per source */
export function SourcesCard({ sources }: { sources: AnalyticsSourceRow[] }) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const max = Math.max(1, ...sources.map((s) => s.visitors));

  return (
    <SectionCard title={t("sources_title")}>
      {sources.length === 0 ? (
        <EmptyLine text={t("sources_empty")} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="text-xs text-weaker">
                <th className="pb-2 text-start font-medium">{t("source")}</th>
                <th className="pb-2 text-center font-medium">{t("visitors")}</th>
                <th className="pb-2 text-center font-medium">{t("purchases")}</th>
                <th className="pb-2 text-end font-medium">{t("revenue")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {sources.map((s) => (
                <tr key={s.source}>
                  <td className="py-2.5 text-start">
                    <div className="flex flex-col gap-1">
                      <span className="flex items-center gap-1.5 font-medium text-strong">
                        <Globe2 className="size-3.5 shrink-0 text-weaker" />
                        <span dir={s.source === "direct" ? undefined : "ltr"} className="truncate">
                          {f.sourceLabel(s.source)}
                        </span>
                      </span>
                      <span className="h-1 overflow-hidden rounded-full bg-surface-neutral">
                        <span
                          className="block h-full rounded-full bg-brand-primary-weak"
                          style={{ width: `${(s.visitors / max) * 100}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td dir="ltr" className="py-2.5 text-center tabular-nums">
                    {f.num(s.visitors)}
                  </td>
                  <td dir="ltr" className="py-2.5 text-center tabular-nums">
                    {f.num(s.purchases)}
                  </td>
                  <td className="py-2.5 text-end font-semibold tabular-nums">
                    <span dir="ltr">{f.money(s.revenue)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}

export function EmptyLine({ text }: { text: string }) {
  return <p className="rounded-xl bg-surface-neutral px-4 py-6 text-center text-sm text-weaker">{text}</p>;
}
