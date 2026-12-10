import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getCategoryById } from "@/lib/api/category.api";
import catchError from "@/lib/utils/catch-error";
import CategoryForm from "./_components/category-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slugs?: string[] }>;
}): Promise<Metadata> {
  const [t, { slugs }] = await Promise.all([
    getTranslations("Categories"),
    params,
  ]);
  return { title: slugs?.[0] ? t("edit_title") : t("add_category") };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slugs?: string[] }>;
}) {
  // Resolve params: no id = add, an id = view / edit
  const resolvedParams = await params;
  const categoryId = resolvedParams.slugs?.[0];

  if (!categoryId) return <CategoryForm />;

  // Fetch the category (edit mode only)
  const [category, error] = await catchError(() => getCategoryById(categoryId));
  if (error !== null) {
    const t = await getTranslations("Categories");
    return (
      <PageErrorState
        error={error}
        backHref="/categories"
        backLabel={t("back_to_list")}
      />
    );
  }

  return <CategoryForm category={category} />;
}
