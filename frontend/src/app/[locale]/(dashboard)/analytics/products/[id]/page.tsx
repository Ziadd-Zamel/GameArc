import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { type AnalyticsRangeParams, resolveAnalyticsRange } from "@/lib/utils/analytics-range";
import ProductAnalyticsPage from "./_components/product-analytics-page";

interface ProductPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<AnalyticsRangeParams>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Analytics");
  return { title: t("product_title") };
}

export default async function Page({ params, searchParams }: ProductPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return (
    <ProductAnalyticsPage
      id={id}
      range={resolveAnalyticsRange(query)}
      query={{ range: query.range, date_from: query.date_from, date_to: query.date_to }}
    />
  );
}
