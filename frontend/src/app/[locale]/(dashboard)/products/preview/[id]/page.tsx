import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getProductById, getProductPackages } from "@/lib/api/product.api";
import catchError from "@/lib/utils/catch-error";
import StorePreview from "./_components/store-preview";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StorePreview");
  return { title: t("title") };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // The product page as the store would build it: the product and its packages
  const [[product, productError], [packages, packagesError]] =
    await Promise.all([
      catchError(() => getProductById(id)),
      catchError(() => getProductPackages(id)),
    ]);

  const error = productError ?? packagesError;
  if (error !== null || product === null || packages === null) {
    const t = await getTranslations("Products");
    return (
      <PageErrorState
        error={error ?? ""}
        backHref="/products"
        backLabel={t("back_to_list")}
      />
    );
  }

  return <StorePreview product={product} tree={packages} />;
}
