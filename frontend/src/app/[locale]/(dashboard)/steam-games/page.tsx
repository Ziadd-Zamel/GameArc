import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import SteamGamesPage from "./_components/steam-games-page";

interface PageProps {
  searchParams: Promise<{ page?: string; per_page?: string; search?: string; status?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SteamGames");
  return { title: t("title") };
}

export default async function Page({ searchParams }: PageProps) {
  const { page, per_page, search, status } = await searchParams;

  return (
    <SteamGamesPage
      page={Math.max(1, Math.trunc(Number(page)) || 1)}
      per_page={Math.max(1, Math.min(100, Math.trunc(Number(per_page)) || 15))}
      search={search?.trim().slice(0, 100) || undefined}
      status={status === "active" || status === "inactive" ? status : undefined}
    />
  );
}
