import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AddGamePage from "./_components/add-game-page";

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SteamGames");
  return { title: t("add_game") };
}

export default async function Page({ searchParams }: PageProps) {
  const { page, search } = await searchParams;

  return (
    <AddGamePage
      page={Math.min(100, Math.max(1, Math.trunc(Number(page)) || 1))}
      search={search?.trim().slice(0, 100) || undefined}
    />
  );
}
