"use client";

import { AlertTriangle, ArrowLeft, ArrowRight, Bot, CheckCircle2, CircleX, Info, User } from "lucide-react";
import { useFormatter, useLocale, useNow, useTranslations } from "next-intl";
import { useState } from "react";
import { SectionCard } from "@/components/shared/section-card";
import { pageTabs } from "@/components/shared/page-tabs";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DASHBOARD_PATH } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import PriceWatch from "./price-watch";

type Period = "today" | "week" | "month";

export default function OverviewView({ data }: { data: OverviewData }) {
  return (
    <div className="flex flex-col gap-5">
      <AttentionCard items={data.attention} />
      <StatsPanel stats={data.stats} />
      <div className="grid gap-5 xl:grid-cols-2">
        <ProvidersCard providers={data.providers} />
        <RecentCard recent={data.recent} />
      </div>
      <PriceWatch watch={data.priceWatch} />
    </div>
  );
}

function useArrow() {
  return useLocale() === "ar" ? ArrowLeft : ArrowRight;
}

// ── Needs attention ─────────────────────────────────────────────────────

function AttentionCard({ items }: { items: OverviewAttention[] }) {
  const t = useTranslations("Overview");
  const format = useFormatter();
  const Arrow = useArrow();

  return (
    <SectionCard title={t("attention_title")}>
      {items.length === 0 ? (
        <div className="flex items-center gap-2 px-1 py-2 text-sm font-medium text-success">
          <CheckCircle2 className="size-5" />
          {t("all_good")}
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item, i) => {
            const Icon = item.level === "error" ? CircleX : AlertTriangle;
            const values = {
              count: item.count ?? 0,
              ...item.values,
              ...(typeof item.values?.balance === "number" && {
                balance: format.number(item.values.balance, { maximumFractionDigits: 2 }),
              }),
            };
            const href = item.href.startsWith("#") ? item.href : `${DASHBOARD_PATH}${item.href}`;
            return (
              <li key={`${item.key}-${i}`}>
                <Link
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors",
                    item.level === "error"
                      ? "border-error/30 bg-error/5 hover:bg-error/10"
                      : "border-warning/30 bg-warning/5 hover:bg-warning/10",
                  )}
                >
                  <Icon className={cn("size-5 shrink-0", item.level === "error" ? "text-error" : "text-warning")} />
                  <span className="flex-1 font-medium text-strong">{t(`attention.${item.key}`, values)}</span>
                  <Arrow className="size-4 shrink-0 text-weaker" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

// ── Numbers ─────────────────────────────────────────────────────────────

function StatsPanel({ stats }: { stats: OverviewData["stats"] }) {
  const t = useTranslations("Overview");
  const [period, setPeriod] = useState<Period>("today");

  return (
    <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)} dir={useLocale() === "ar" ? "rtl" : "ltr"}>
      <TabsList className={pageTabs.list}>
        {(["today", "week", "month"] as const).map((p) => (
          <TabsTrigger key={p} value={p} className={pageTabs.trigger} indicatorClassName={pageTabs.indicator}>
            {t(`period.${p}`)}
          </TabsTrigger>
        ))}
      </TabsList>
      {(["today", "week", "month"] as const).map((p) => (
        <TabsContent key={p} value={p}>
          <PeriodTiles stats={stats[p]} unpaid={stats.unpaid} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function Tile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "good" | "bad" }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-surface-raised p-4">
      <span className="text-sm text-weak">{label}</span>
      <span
        dir="ltr"
        className={cn(
          "text-start text-2xl font-bold tabular-nums text-strong rtl:text-end",
          tone === "good" && "text-success",
          tone === "bad" && "text-error",
        )}
      >
        {value}
      </span>
      {sub ? <span className="text-xs text-weaker">{sub}</span> : null}
    </div>
  );
}

function PeriodTiles({ stats, unpaid }: { stats: OverviewPeriod; unpaid: number }) {
  const t = useTranslations("Overview");
  const format = useFormatter();
  const money = (n: number, currency: string) =>
    format.number(n, { style: "currency", currency, maximumFractionDigits: 2 });

  // The store's main currency is the one that sold most; others are listed under it
  const [main, ...others] = stats.money;
  const othersLine = (pick: (m: OverviewMoney) => number | null) =>
    others
      .map((m) => {
        const v = pick(m);
        return v === null ? null : money(v, m.currency);
      })
      .filter(Boolean)
      .join(" · ") || undefined;

  const profit = main?.profit ?? null;
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Tile
        label={t("sales")}
        value={main ? money(main.sales, main.currency) : "0"}
        sub={othersLine((m) => m.sales)}
      />
      <Tile
        label={t("profit")}
        value={main ? (profit === null ? "—" : money(profit, main.currency)) : "0"}
        sub={othersLine((m) => m.profit) ?? t("profit_hint")}
        tone={profit === null || !main ? undefined : profit >= 0 ? "good" : "bad"}
      />
      <Tile
        label={t("paid_orders")}
        value={format.number(stats.paidOrders)}
        sub={t("orders_sub", { completed: stats.completed, failed: stats.failed, unpaid })}
      />
      <Tile label={t("new_customers")} value={format.number(stats.newCustomers)} />
    </div>
  );
}

// ── Providers ───────────────────────────────────────────────────────────

function ProvidersCard({ providers }: { providers: OverviewProvider[] }) {
  const t = useTranslations("Overview");
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const Arrow = useArrow();

  return (
    <SectionCard title={t("providers_title")}>
      <ul className="flex flex-col divide-y divide-border-default">
        {providers.map((p) => (
          <li key={p.id}>
            <Link
              href={`${DASHBOARD_PATH}/providers/${p.id}`}
              className="flex items-center gap-3 rounded-lg px-1 py-3 hover:bg-surface-neutral"
            >
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="font-semibold text-strong">{p.name}</span>
                <span className="text-xs text-weaker" suppressHydrationWarning>
                  {!p.isActive
                    ? t("provider_off")
                    : !p.configured
                      ? t("provider_no_keys")
                      : p.syncStatus === "FAILED"
                        ? t("sync_failed_short")
                        : p.balanceCheckedAt
                          ? t("checked_at", { time: format.relativeTime(new Date(p.balanceCheckedAt), now) })
                          : t("balance_unknown")}
                </span>
              </div>
              <span
                dir="ltr"
                className={cn("font-bold tabular-nums", p.low ? "text-error" : "text-strong")}
              >
                {p.balance === null
                  ? "—"
                  : p.balanceCurrency && /^[A-Z]{3}$/.test(p.balanceCurrency)
                    ? format.number(p.balance, { style: "currency", currency: p.balanceCurrency })
                    : format.number(p.balance, { maximumFractionDigits: 2 })}
              </span>
              {p.low ? (
                <Badge variant="error" tone="subtle" shape="rounded">
                  {t("low")}
                </Badge>
              ) : null}
              <Arrow className="size-4 text-weaker" />
            </Link>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

// ── Latest activity ─────────────────────────────────────────────────────

const LEVEL_ICON = {
  INFO: { icon: Info, className: "text-info" },
  WARNING: { icon: AlertTriangle, className: "text-warning" },
  ERROR: { icon: CircleX, className: "text-error" },
} as const;

function RecentCard({ recent }: { recent: OverviewData["recent"] }) {
  const t = useTranslations("Overview");
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });

  return (
    <SectionCard
      title={
        <div className="flex items-center justify-between gap-2">
          <span>{t("recent_title")}</span>
          <Link href={`${DASHBOARD_PATH}/activity`} className="text-sm font-medium text-brand-primary hover:underline">
            {t("all_logs")}
          </Link>
        </div>
      }
    >
      {recent.length === 0 ? (
        <p className="px-1 py-2 text-sm text-weaker">{t("no_activity")}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border-default">
          {recent.map((log) => {
            const level = LEVEL_ICON[log.level];
            const Icon = level.icon;
            return (
              <li key={log.id} className="flex items-start gap-3 px-1 py-2.5">
                <Icon className={cn("mt-0.5 size-4 shrink-0", level.className)} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span dir="ltr" className="break-words text-start text-sm text-strong rtl:text-end">
                    {log.message}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-weaker" suppressHydrationWarning>
                    {log.actorId ? <User className="size-3" /> : <Bot className="size-3" />}
                    {log.actorName ?? t("system")} · {format.relativeTime(new Date(log.createdAt), now)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
