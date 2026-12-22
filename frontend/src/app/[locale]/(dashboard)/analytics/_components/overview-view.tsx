"use client";

import {
  Banknote,
  CreditCard,
  Eye,
  FileText,
  Monitor,
  MousePointerClick,
  Percent,
  ShoppingBag,
  Smartphone,
  Tablet,
  Users,
  UserRound,
} from "lucide-react";
import { useTranslations } from "next-intl";
import EmptyState from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { useAnalyticsFormat } from "../_lib/use-analytics-format";
import { DailyChart, EmptyLine, FunnelCard, SourcesCard, StatTile } from "./analytics-blocks";

const DEVICE_ICON = { mobile: Smartphone, tablet: Tablet, desktop: Monitor } as const;
const DEVICE_COLORS = [
  "bg-brand-primary-strong",
  "bg-brand-primary-weak",
  "bg-brand-primary-weaker",
  "bg-success-strong",
];

export default function OverviewView({ data, rangeQuery }: { data: AnalyticsOverview; rangeQuery: string }) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const { totals, funnel } = data;

  if (totals.sessions === 0 && totals.visitors === 0 && totals.purchases === 0) {
    return (
      <EmptyState
        icon={Users}
        title={t("no_visits_title")}
        description={t("no_visits_description")}
        action={
          <Button variant="brand-soft" size="lg" className="rounded-lg" asChild>
            <Link href="/analytics/pixels">{t("pixels_title")}</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile icon={Users} label={t("visitors")} value={f.num(totals.visitors)} />
        <StatTile icon={UserRound} label={t("sessions")} value={f.num(totals.sessions)} />
        <StatTile icon={FileText} label={t("page_views")} value={f.num(totals.pageViews)} />
        <StatTile icon={Eye} label={t("product_views")} value={f.num(totals.productViews)} />
        <StatTile icon={CreditCard} label={t("checkouts")} value={f.num(totals.checkouts)} />
        <StatTile icon={ShoppingBag} label={t("purchases")} value={f.num(totals.purchases)} />
        <StatTile icon={Banknote} label={t("revenue")} value={f.money(totals.revenue)} />
        <StatTile
          icon={Percent}
          label={t("conversion_rate")}
          value={f.rate(totals.conversionRate)}
          sub={t("conversion_hint")}
        />
      </div>

      <DailyChart daily={data.daily} visitors={totals.visitors} />

      <div className="grid gap-5 xl:grid-cols-2">
        <FunnelCard
          steps={[
            { key: "visitors", label: t("funnel.visitors"), value: funnel.visitors },
            { key: "productViewers", label: t("funnel.productViewers"), value: funnel.productViewers },
            { key: "packageSelectors", label: t("funnel.packageSelectors"), value: funnel.packageSelectors },
            { key: "checkoutStarters", label: t("funnel.checkoutStarters"), value: funnel.checkoutStarters },
            { key: "buyers", label: t("funnel.buyers"), value: funnel.buyers },
          ]}
        />
        <div className="flex flex-col gap-5">
          <DevicesCard devices={data.devices} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <QuickLink
              href={`/analytics/products${rangeQuery}`}
              icon={MousePointerClick}
              title={t("products_title")}
              text={t("products_link_hint")}
            />
            <QuickLink
              href={`/analytics/visitors${rangeQuery}`}
              icon={Users}
              title={t("visitors_title")}
              text={t("visitors_link_hint")}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <SourcesCard sources={data.sources} />
        <TopPagesCard pages={data.topPages} />
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  title,
  text,
}: {
  href: string;
  icon: typeof Users;
  title: string;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-start gap-3 rounded-2xl bg-surface-raised p-4 transition-colors hover:bg-brand-primary-weakest"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary-weakest text-brand-primary">
        <Icon className="size-5" />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="font-semibold text-strong">{title}</span>
        <span className="text-xs leading-5 text-weaker">{text}</span>
      </span>
    </Link>
  );
}

function DevicesCard({ devices }: { devices: AnalyticsOverview["devices"] }) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const total = devices.reduce((sum, d) => sum + d.visitors, 0);

  return (
    <SectionCard title={t("devices_title")}>
      {devices.length === 0 || total === 0 ? (
        <EmptyLine text={t("devices_empty")} />
      ) : (
        <div className="flex flex-col gap-3">
          {/* One stacked bar, then the numbers */}
          <div className="flex h-3 overflow-hidden rounded-full bg-surface-neutral">
            {devices.map((d, i) => (
              <span
                key={d.device}
                className={DEVICE_COLORS[i % DEVICE_COLORS.length]}
                style={{ width: `${(d.visitors / total) * 100}%` }}
              />
            ))}
          </div>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {devices.map((d, i) => {
              const Icon = DEVICE_ICON[d.device as keyof typeof DEVICE_ICON] ?? Monitor;
              return (
                <li key={d.device} className="flex items-center gap-2.5 rounded-xl bg-surface-neutral p-3">
                  <span
                    className={cn("size-2.5 shrink-0 rounded-full", DEVICE_COLORS[i % DEVICE_COLORS.length])}
                  />
                  <Icon className="size-4 shrink-0 text-weaker" />
                  <span className="flex-1 truncate text-sm text-strong">{f.deviceLabel(d.device)}</span>
                  <span dir="ltr" className="text-sm font-semibold tabular-nums text-strong">
                    {f.share(d.visitors, total)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </SectionCard>
  );
}

function TopPagesCard({ pages }: { pages: AnalyticsOverview["topPages"] }) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();

  return (
    <SectionCard title={t("top_pages_title")}>
      {pages.length === 0 ? (
        <EmptyLine text={t("top_pages_empty")} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[360px] text-sm">
            <thead>
              <tr className="text-xs text-weaker">
                <th className="pb-2 text-start font-medium">{t("page")}</th>
                <th className="pb-2 text-center font-medium">{t("views")}</th>
                <th className="pb-2 text-end font-medium">{t("visitors")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {pages.map((p) => (
                <tr key={p.path}>
                  <td className="max-w-0 py-2.5 text-start">
                    <span
                      dir="ltr"
                      className="inline-block max-w-full truncate align-middle font-medium text-strong"
                      title={p.path}
                    >
                      {p.path}
                    </span>
                  </td>
                  <td className="w-20 py-2.5 text-center tabular-nums">
                    <span dir="ltr">{f.num(p.views)}</span>
                  </td>
                  <td className="w-20 py-2.5 text-end tabular-nums">
                    <span dir="ltr">{f.num(p.visitors)}</span>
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
