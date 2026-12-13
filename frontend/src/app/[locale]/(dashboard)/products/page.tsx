import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ProductsPage from "./_components/products-page";

interface MainPageProps {
  searchParams: Promise<{
    page?: string;
    per_page?: string;
    search?: string;
    status?: string;
    kind?: string;
    category?: string;
  }>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Products");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const resolvedParams = await searchParams;

  const page = Math.max(1, Number(resolvedParams.page) || 1);
  // The API caps limit at 100
  const per_page = Math.max(
    1,
    Math.min(100, Number(resolvedParams.per_page) || 20),
  );
  const search = resolvedParams.search?.trim() || undefined;
  const status =
    resolvedParams.status === "active" || resolvedParams.status === "inactive"
      ? resolvedParams.status
      : undefined;
  const kind =
    resolvedParams.kind === "TOPUP" || resolvedParams.kind === "GIFT_CARD"
      ? resolvedParams.kind
      : undefined;
  const categoryId =
    resolvedParams.category && UUID.test(resolvedParams.category)
      ? resolvedParams.category
      : undefined;

  return (
    <ProductsPage
      page={page}
      per_page={per_page}
      search={search}
      status={status}
      kind={kind}
      categoryId={categoryId}
    />
  );
}
