"use client";

import { Banknote, CreditCard, ExternalLink, Eye, Hand, Percent, ShoppingBag, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { storeProductPath } from "@/config/store";
import { Link } from "@/i18n/navigation";
import AnalyticsHeader from "../../../_components/analytics-header";
import {
  DailyChart,
  EmptyLine,
  FunnelCard,
  SourcesCard,
  StatTile,
} from "../../../_components/analytics-blocks";
import { useAnalyticsFormat } from "../../../_lib/use-analytics-format";
import { ProductThumb } from "../../_components/products-analytics-table";

interface ProductAnalyticsViewProps {
  data: AnalyticsProductDetails;
  range: AnalyticsRange & { preset: AnalyticsRangePreset };
  rangeQuery: string;
}

export default function ProductAnalyticsView({ data, range, rangeQuery }: ProductAnalyticsViewProps) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const { product, totals } = data;
  const name = f.nameOf(product);
  const visitsQuery = `${rangeQuery ? `${rangeQuery}&` : "?"}product=${product.id}`;

  return (
    <div className="flex flex-col gap-5">
      <AnalyticsHeader
        title={name}
        range={range}
        breadcrumbs={[
          { label: t("products_title"), href: `/analytics/products${rangeQuery}` },
          { label: name },
        ]}
        extra={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <ProductThumb imageUrl={product.imageUrl} />
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-lg font-bold text-strong">{name}</span>
                <span dir="ltr" className="text-start text-xs text-weaker rtl:text-end">
                  {storeProductPath(product.kind, product.slug)}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="brand-soft" size="lg" className="rounded-lg" asChild>
                <Link href={`/analytics/visitors${visitsQuery}`}>
                  <Users className="size-4" />
                  {t("see_visits")}
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="rounded-lg border" asChild>
                <Link href={`/products/add-edit-products/${product.id}?mode=view`}>
                  <ExternalLink className="size-4" />
                  {t("open_product")}
                </Link>
              </Button>
            </div>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={Eye} label={t("views")} value={f.num(totals.views)} />
        <StatTile icon={Users} label={t("visitors")} value={f.num(totals.visitors)} />
        <StatTile icon={Hand} label={t("selects")} value={f.num(totals.selects)} />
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

      <DailyChart daily={data.daily} visitors={data.totals.visitors} views="productViews" />

      <div className="grid gap-5 xl:grid-cols-2">
        <FunnelCard
          steps={[
            { key: "visitors", label: t("funnel.productViewers"), value: totals.visitors },
            { key: "selects", label: t("selects"), value: totals.selects },
            { key: "checkouts", label: t("checkouts"), value: totals.checkouts },
            { key: "purchases", label: t("purchases"), value: totals.purchases },
          ]}
        />
        <SourcesCard sources={data.sources} />
      </div>

      <PackagesCard packages={data.packages} />
    </div>
  );
}

function PackagesCard({ packages }: { packages: AnalyticsProductDetails["packages"] }) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();

  return (
    <SectionCard title={t("packages_title")}>
      {packages.length === 0 ? (
        <EmptyLine text={t("packages_empty")} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-xs text-weaker">
                <th className="pb-2 text-start font-medium">{t("package")}</th>
                <th className="pb-2 text-center font-medium">{t("selects")}</th>
                <th className="pb-2 text-center font-medium">{t("checkouts")}</th>
                <th className="pb-2 text-center font-medium">{t("purchases")}</th>
                <th className="pb-2 text-end font-medium">{t("revenue")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {packages.map((p) => (
                <tr key={p.packageId}>
                  <td className="py-2.5 text-start font-medium text-strong">{f.nameOf(p)}</td>
                  <td className="py-2.5 text-center tabular-nums">
                    <span dir="ltr">{f.num(p.selects)}</span>
                  </td>
                  <td className="py-2.5 text-center tabular-nums">
                    <span dir="ltr">{f.num(p.checkouts)}</span>
                  </td>
                  <td className="py-2.5 text-center tabular-nums">
                    <span dir="ltr">{f.num(p.purchases)}</span>
                  </td>
                  <td className="py-2.5 text-end font-semibold tabular-nums">
                    <span dir="ltr">{f.money(p.revenue)}</span>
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
