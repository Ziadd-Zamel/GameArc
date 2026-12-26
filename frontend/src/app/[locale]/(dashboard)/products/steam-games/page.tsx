import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import SteamGamesPage from "./_components/steam-games-page";

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SteamGames");
  return { title: t("title") };
}

export default async function Page({ searchParams }: PageProps) {
  const { page, search } = await searchParams;

  return (
    <SteamGamesPage
      page={Math.min(100, Math.max(1, Math.trunc(Number(page)) || 1))}
      search={search?.trim().slice(0, 100) || undefined}
    />
  );
}
