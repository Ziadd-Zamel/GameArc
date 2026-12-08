import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ComparePage from "./_components/compare-page";

interface MainPageProps {
  searchParams: Promise<{
    search?: string;
    kind?: string;
    stock?: string;
    multi?: string;
  }>;
}

const KINDS: CompareKind[] = ["all", "topups", "gift_cards"];

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Compare");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const resolvedParams = await searchParams;

  // The API takes 2 to 100 characters
  const search = resolvedParams.search?.trim().slice(0, 100);
  const kind = KINDS.find((k) => k === resolvedParams.kind) ?? "all";

  return (
    <ComparePage
      search={search && search.length >= 2 ? search : undefined}
      kind={kind}
      inStockOnly={resolvedParams.stock === "in"}
      multiOnly={resolvedParams.multi === "1"}
    />
  );
}
