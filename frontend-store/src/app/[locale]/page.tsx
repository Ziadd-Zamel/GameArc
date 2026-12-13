import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import GameTile from "@/components/store/game-tile";

/** Placeholder categories until the store reads its catalog from the API */
const CATEGORIES = ["battle-royale", "shooters", "moba", "strategy", "survival", "casual"] as const;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");

  return (
    <>
      <header className="border-b border-border-default bg-surface-raised">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4">
          <Image src="/brand/wordmark.png" alt="GameArc" width={140} height={16} priority />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <section className="max-w-2xl">
          <h1 className="text-3xl font-bold text-strong sm:text-4xl">{t("title")}</h1>
          <p className="mt-3 text-base text-weak">{t("subtitle")}</p>
        </section>

        <section className="mt-10" aria-labelledby="categories">
          <h2 id="categories" className="text-xl font-bold text-strong">
            {t("categories")}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map((id) => (
              <li key={id}>
                <GameTile name={t(`category.${id}`)} image={`/kit/${id}.webp`} />
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
