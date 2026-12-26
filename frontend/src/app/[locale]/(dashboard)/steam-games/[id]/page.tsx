import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getProductById, getProductPackages } from "@/lib/api/product.api";
import { getSteamGameEditions } from "@/lib/api/steam-game.api";
import catchError from "@/lib/utils/catch-error";
import ProductForm from "../../products/add-edit-products/[[...slugs]]/_components/product-form";
import EditionsTab from "./_components/editions-tab";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SteamGames");
  return { title: t("edit_title") };
}

/** Edit a Steam game: its editions and prices first, then the texts and pictures of its page */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [[game, gameError], [product, productError], [packages, packagesError]] = await Promise.all([
    catchError(() => getSteamGameEditions(id)),
    catchError(() => getProductById(id)),
    catchError(() => getProductPackages(id)),
  ]);

  if (game === null || product === null || packages === null) {
    const t = await getTranslations("SteamGames");
    return (
      <PageErrorState
        error={gameError ?? productError ?? packagesError ?? ""}
        backHref="/steam-games"
        backLabel={t("back_to_list")}
      />
    );
  }

  return (
    <ProductForm
      key={product.id}
      product={product}
      categories={[]}
      packages={packages}
      steamEditions={<EditionsTab game={game} />}
    />
  );
}
