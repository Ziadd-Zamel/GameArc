"use client";

import { CheckCircle2 } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { pageTabs } from "@/components/shared/page-tabs";
import { SectionCard } from "@/components/shared/section-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

type Watch = OverviewData["priceWatch"];

/** Packages on sale that lose money, barely make any, or can't be bought from any provider */
export default function PriceWatch({ watch }: { watch: Watch }) {
  const t = useTranslations("Overview");
  const format = useFormatter();
  const locale = useLocale();
  const tabs = [
    { key: "loss", label: t("watch.loss"), total: watch.atLoss.total, tone: "text-error" },
    {
      key: "thin",
      label: t("watch.thin", { pct: watch.thinMarginPct }),
      total: watch.thin.total,
      tone: "text-warning",
    },
    { key: "stock", label: t("watch.stock"), total: watch.noStock.total, tone: "text-warning" },
  ] as const;
  const first = tabs.find((x) => x.total > 0)?.key ?? "loss";

  return (
    <section id="price-watch" className="scroll-mt-20">
      <SectionCard title={t("watch.title")}>
        <p className="mb-3 px-1 text-sm text-weak">
          {t("watch.description", { count: watch.watched })}
          {watch.ratesUpdatedAt
            ? ` ${t("watch.rates", { time: format.dateTime(new Date(watch.ratesUpdatedAt), { dateStyle: "medium" }) })}`
            : ""}
        </p>
        <Tabs defaultValue={first} dir={locale === "ar" ? "rtl" : "ltr"}>
          <TabsList className={pageTabs.list}>
            {tabs.map((x) => (
              <TabsTrigger
                key={x.key}
                value={x.key}
                className={pageTabs.trigger}
                indicatorClassName={pageTabs.indicator}
              >
                {x.label}
                <span className={cn("ms-1.5 font-bold", x.total > 0 ? x.tone : "text-weaker")}>
                  {x.total}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="loss">
            <PriceTable rows={watch.atLoss.rows} total={watch.atLoss.total} empty={t("watch.loss_empty")} />
          </TabsContent>
          <TabsContent value="thin">
            <PriceTable rows={watch.thin.rows} total={watch.thin.total} empty={t("watch.thin_empty")} />
          </TabsContent>
          <TabsContent value="stock">
            <StockTable rows={watch.noStock.rows} total={watch.noStock.total} />
          </TabsContent>
        </Tabs>
      </SectionCard>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 px-1 py-3 text-sm font-medium text-success">
      <CheckCircle2 className="size-5" />
      {text}
    </div>
  );
}

function More({ shown, total }: { shown: number; total: number }) {
  const t = useTranslations("Overview");
  return total > shown ? (
    <p className="px-1 pt-2 text-xs text-weaker">{t("watch.more", { count: total - shown })}</p>
  ) : null;
}

const th = "px-3 py-2 text-start text-xs font-semibold text-weak";
const td = "px-3 py-2.5 text-start";

function PackageCell({
  row,
}: {
  row: Pick<
    OverviewPriceRow,
    "productId" | "productNameEn" | "productNameAr" | "packageNameEn" | "packageNameAr" | "region"
  >;
}) {
  const locale = useLocale();
  return (
    <Link
      href={`/products/add-edit-products/${row.productId}`}
      className="flex flex-col gap-0.5 hover:underline"
    >
      <span className="font-semibold text-strong">
        {locale === "ar" ? row.productNameAr : row.productNameEn}
      </span>
      <span className="text-xs text-weaker">
        {locale === "ar" ? row.packageNameAr : row.packageNameEn} · {row.region}
      </span>
    </Link>
  );
}

function PriceTable({ rows, total, empty }: { rows: OverviewPriceRow[]; total: number; empty: string }) {
  const t = useTranslations("Overview");
  const format = useFormatter();
  if (!rows.length) return <Empty text={empty} />;
  const money = (n: number, currency: string) => format.number(n, { style: "currency", currency });

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-border-default">
            <th className={th}>{t("watch.package")}</th>
            <th className={th}>{t("watch.zone")}</th>
            <th className={th}>{t("watch.price")}</th>
            <th className={th}>{t("watch.cost")}</th>
            <th className={th}>{t("watch.profit")}</th>
            <th className={th}>{t("watch.provider")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-default">
          {rows.map((r) => (
            <tr key={`${r.packageId}-${r.zone}`}>
              <td className={td}>
                <PackageCell row={r} />
              </td>
              <td className={td}>{r.zone}</td>
              <td className={cn(td, "tabular-nums")} dir="ltr">
                {money(r.price, r.currency)}
              </td>
              <td className={cn(td, "tabular-nums")} dir="ltr">
                {money(r.cost, r.currency)}
              </td>
              <td
                className={cn(td, "font-semibold tabular-nums", r.profit < 0 ? "text-error" : "text-warning")}
                dir="ltr"
              >
                {money(r.profit, r.currency)} (
                {format.number(r.marginPct / 100, { style: "percent", maximumFractionDigits: 1 })})
              </td>
              <td className={cn(td, "text-weak")}>{r.provider}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <More shown={rows.length} total={total} />
    </div>
  );
}

function StockTable({ rows, total }: { rows: OverviewNoStockRow[]; total: number }) {
  const t = useTranslations("Overview");
  if (!rows.length) return <Empty text={t("watch.stock_empty")} />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr className="border-b border-border-default">
            <th className={th}>{t("watch.package")}</th>
            <th className={th}>{t("watch.why")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-default">
          {rows.map((r) => (
            <tr key={r.packageId}>
              <td className={td}>
                <PackageCell row={r} />
              </td>
              <td className={cn(td, "text-warning")}>
                {r.linked === 0 ? t("watch.none_linked") : t("watch.out_of_stock", { count: r.linked })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <More shown={rows.length} total={total} />
    </div>
  );
}
