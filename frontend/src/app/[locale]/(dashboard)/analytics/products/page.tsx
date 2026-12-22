import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ANALYTICS_PRODUCT_SORTS } from "@/lib/api/analytics.api";
import { type AnalyticsRangeParams, resolveAnalyticsRange } from "@/lib/utils/analytics-range";
import ProductsAnalyticsPage from "./_components/products-analytics-page";

interface MainPageProps {
  searchParams: Promise<AnalyticsRangeParams & { q?: string; sort?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Analytics");
  return { title: t("products_title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const params = await searchParams;
  const q = params.q?.trim() || undefined;
  // A hand-edited URL shouldn't turn into an API validation error
  const sort = ANALYTICS_PRODUCT_SORTS.find((s) => s === params.sort);

  return (
    <ProductsAnalyticsPage
      range={resolveAnalyticsRange(params)}
      query={{ range: params.range, date_from: params.date_from, date_to: params.date_to }}
      q={q}
      sort={sort}
    />
  );
}
