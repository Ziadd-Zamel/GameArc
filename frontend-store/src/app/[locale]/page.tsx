import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { allowIndexing } from "@/config/site";
import { CatalogueBoard } from "./_review/catalogue-board";

/*
 * Temporary: until the real home is built, the home page shows the review board of the catalogue and product page
 * components (simulated data only). Never reachable in production (allowIndexing → 404).
 */

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (allowIndexing) notFound();

  return (
    <main>
      <CatalogueBoard />
    </main>
  );
}
