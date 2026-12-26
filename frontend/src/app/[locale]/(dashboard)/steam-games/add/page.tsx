import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AddGame from "./_components/add-game";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SteamGames");
  return { title: t("add_game") };
}

export default function Page() {
  return <AddGame />;
}
