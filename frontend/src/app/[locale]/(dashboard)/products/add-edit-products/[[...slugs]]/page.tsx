import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getCategories } from "@/lib/api/category.api";
import { getProductById, getProductPackages } from "@/lib/api/product.api";
import { redirect } from "@/i18n/navigation";
import catchError from "@/lib/utils/catch-error";
import ProductForm from "./_components/product-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slugs?: string[] }>;
}): Promise<Metadata> {
  const [t, { slugs }] = await Promise.all([getTranslations("Products"), params]);
  return { title: slugs?.[0] ? t("edit_title") : t("add_product") };
}

export default async function Page({ params }: { params: Promise<{ slugs?: string[] }> }) {
  // Resolve params: no id = add, an id = view / edit
  const { slugs } = await params;
  const productId = slugs?.[0];

  // The categories to pick from, and the product in edit mode
  const [[categories, categoriesError], productResult, packagesResult] = await Promise.all([
    catchError(() => getCategories({ per_page: 100 })),
    productId ? catchError(() => getProductById(productId)) : null,
    productId ? catchError(() => getProductPackages(productId)) : null,
  ]);

  const error = productResult?.[1] ?? packagesResult?.[1] ?? categoriesError;
  if (error !== null || categories === null) {
    const t = await getTranslations("Products");
    return <PageErrorState error={error ?? ""} backHref="/products" backLabel={t("back_to_list")} />;
  }

  // A Steam game has its own edit page; older links to it still come here
  if (productResult?.[0]?.kind === "STEAM_GAME")
    redirect({ href: `/steam-games/${productId}`, locale: await getLocale() });

  return (
    <ProductForm
      product={productResult?.[0] ?? undefined}
      categories={categories.data}
      packages={packagesResult?.[0] ?? undefined}
    />
  );
}
