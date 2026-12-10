import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AvatarsPage from "./_components/avatars-page";

interface MainPageProps {
  searchParams: Promise<{
    page?: string;
    per_page?: string;
    status?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Avatars");
  return { title: t("title") };
}

export default async function Page({ searchParams }: MainPageProps) {
  const params = await searchParams;
  // Only active/inactive reach the API; "all" means no filter
  const status =
    params.status === "active" || params.status === "inactive"
      ? params.status
      : undefined;

  return (
    <AvatarsPage
      page={Math.max(1, Number(params.page) || 1)}
      per_page={Math.max(1, Math.min(100, Number(params.per_page) || 50))}
      status={status}
    />
  );
}
