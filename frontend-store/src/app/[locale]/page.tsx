import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { allowIndexing } from "@/config/site";
import { KitBoard } from "./_review/kit-board";

/* Temporary: the home page shows the kit for review while it is rebuilt. Never reachable in production. */

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (allowIndexing) notFound();

  return (
    <main className="mx-auto max-w-(--container-page) px-4 py-8 sm:px-6 sm:py-12">
      <KitBoard locale={locale === "en" ? "en" : "ar"} />
    </main>
  );
}
