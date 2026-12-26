import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ReviewsPage from "./_components/reviews-page";

interface MainPageProps {
  searchParams: Promise<{ page?: string; per_page?: string; status?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Reviews");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const per_page = Math.max(1, Math.min(100, Number(params.per_page) || 15));
  // A hand-edited URL shouldn't turn into an API validation error
  const status = (["PENDING", "APPROVED", "REJECTED"] as const).find((s) => s === params.status);

  return <ReviewsPage page={page} per_page={per_page} status={status} />;
}
