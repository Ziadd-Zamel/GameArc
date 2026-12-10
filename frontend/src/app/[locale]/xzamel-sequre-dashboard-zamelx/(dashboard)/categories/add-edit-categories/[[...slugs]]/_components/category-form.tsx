"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { type FieldErrors, useForm } from "react-hook-form";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { pageTabs } from "@/components/shared/page-tabs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";
import {
  CONTENT_FIELDS,
  type CategoryFields,
  useCategorySchema,
} from "@/lib/schemas/category.schema";
import {
  useCreateCategory,
  useUpdateCategory,
} from "../../../_hooks/use-category";
import CategoryContent from "./category-content";
import CategorySeo from "./category-seo";
import { DASHBOARD_PATH } from "@/config/routes";

type Tab = "content" | "seo";


export default function CategoryForm({ category }: { category?: Category }) {
  // Translation
  const t = useTranslations("Categories");
  const locale = useLocale();
  const router = useRouter();

  // View or edit (?mode=view comes from the list)
  const [mode, setMode] = useQueryState("mode");
  const isViewMode = Boolean(category) && mode === "view";
  const [tab, setTab] = useState<Tab>("content");

  // Category hooks
  const { isPending: isCreating, createCategory } = useCreateCategory();
  const { isPending: isUpdating, updateCategory } = useUpdateCategory();
  const isPending = isCreating || isUpdating;

  // Schema and form
  const categorySchema = useCategorySchema();
  const form = useForm<CategoryFields>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      nameEn: category?.nameEn ?? "",
      nameAr: category?.nameAr ?? "",
      descriptionEn: category?.descriptionEn ?? "",
      descriptionAr: category?.descriptionAr ?? "",
      slug: category?.slug ?? "",
      image:
        category?.imagePath && category.imageUrl
          ? { path: category.imagePath, url: category.imageUrl }
          : null,
      isActive: category?.isActive ?? true,
      showOnHome: category?.showOnHome ?? false,
      metaTitleEn: category?.metaTitleEn ?? "",
      metaTitleAr: category?.metaTitleAr ?? "",
      metaDescriptionEn: category?.metaDescriptionEn ?? "",
      metaDescriptionAr: category?.metaDescriptionAr ?? "",
      imageAltEn: category?.imageAltEn ?? "",
      imageAltAr: category?.imageAltAr ?? "",
    },
  });

  // Submit
  function onSubmit({ image, ...values }: CategoryFields) {
    // The schema makes sure there is a picture
    const data = { ...values, imagePath: image?.path ?? "" };
    if (category) updateCategory({ id: category.id, ...data });
    else createCategory(data);
  }

  // A mistake on the tab that isn't showing: open that tab
  function onInvalid(errors: FieldErrors<CategoryFields>) {
    const onContent = Object.keys(errors).some((key) =>
      CONTENT_FIELDS.includes(key as keyof CategoryFields),
    );
    setTab(onContent ? "content" : "seo");
  }

  const name = category
    ? locale === "ar"
      ? category.nameAr
      : category.nameEn
    : null;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, onInvalid)}
        className="space-y-6"
      >
        {/* Header */}
        <PageHeader
          breadcrumbs={[
            { label: t("title"), href: `${DASHBOARD_PATH}/categories` },
            { label: name ?? t("add_category") },
          ]}
          action={
            isViewMode ? (
              <Button
                type="button"
                size="lg"
                className="rounded-lg"
                onClick={(e) => {
                  // Defer so this click doesn't land on the Save button that replaces it
                  e.preventDefault();
                  window.setTimeout(() => void setMode(null), 0);
                }}
              >
                <Pencil className="size-4" />
                {t("edit")}
              </Button>
            ) : (
              <>
                <Button
                  type="submit"
                  disabled={isPending}
                  size="lg"
                  className="rounded-lg"
                >
                  {isPending && <Loader2 className="size-4 animate-spin" />}
                  {category ? t("save") : t("create")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="rounded-lg"
                  onClick={() => router.push(`${DASHBOARD_PATH}/categories`)}
                >
                  {t("cancel")}
                </Button>
              </>
            )
          }
        />

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as Tab)}
          className="w-full"
        >
          <TabsList className={pageTabs.list}>
            <TabsTrigger
              value="content"
              className={pageTabs.trigger}
              indicatorClassName={pageTabs.indicator}
            >
              {t("tab_content")}
            </TabsTrigger>
            <TabsTrigger
              value="seo"
              className={pageTabs.trigger}
              indicatorClassName={pageTabs.indicator}
            >
              {t("tab_seo")}
            </TabsTrigger>
          </TabsList>

          {/* forceMount keeps both tabs' fields registered, so a hidden tab's mistakes still show */}
          <TabsContent
            value="content"
            forceMount
            className="data-[state=inactive]:hidden"
          >
            <CategoryContent
              form={form}
              isNew={!category}
              disabled={isViewMode}
            />
          </TabsContent>

          <TabsContent
            value="seo"
            forceMount
            className="data-[state=inactive]:hidden"
          >
            <CategorySeo
              form={form}
              oldSlugs={category?.oldSlugs ?? []}
              disabled={isViewMode}
            />
          </TabsContent>
        </Tabs>
      </form>
    </Form>
  );
}
