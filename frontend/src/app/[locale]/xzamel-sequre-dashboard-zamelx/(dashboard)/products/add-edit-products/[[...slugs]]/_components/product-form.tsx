"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { endOfDay, format, parseISO } from "date-fns";
import { Loader2, Pencil } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { type FieldErrors, useForm, useWatch } from "react-hook-form";
import PageHeader from "@/components/shared/page-header";
import { pageTabs } from "@/components/shared/page-tabs";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";
import {
  PRODUCT_TABS,
  type ProductFields,
  useProductSchema,
} from "@/lib/schemas/product.schema";
import {
  useCreateProduct,
  useUpdateProduct,
} from "../../../_hooks/use-product";
import ProductPackages from "./packages/product-packages";
import ProductCheckout from "./product-checkout";
import ProductContent from "./product-content";
import ProductImages from "./product-images";
import ProductPageSections from "./product-page-sections";
import ProductSeo from "./product-seo";
import { DASHBOARD_PATH } from "@/config/routes";

/** The product's own fields, saved with the form */
type FormTab = "content" | "page" | "checkout" | "images" | "seo";
const FORM_TABS: FormTab[] = ["content", "page", "checkout", "images", "seo"];
/** Regions and packages: phase two, once the product is saved; each change saves on its own */
const ALL_TABS = [...FORM_TABS, "packages"] as const;
type Tab = (typeof ALL_TABS)[number];

/** The tab a field is on; fields not listed are on the SEO tab */
function tabOf(key: string): FormTab {
  for (const [tab, keys] of Object.entries(PRODUCT_TABS))
    if ((keys as string[]).includes(key)) return tab as FormTab;
  return "seo";
}

/** A stored picture as the uploader's value */
const image = (
  path: string | null | undefined,
  url: string | null | undefined,
) => (path && url ? { path, url } : null);

export default function ProductForm({
  product,
  categories,
  packages,
}: {
  product?: Product;
  categories: CategoryListItem[];
  /** The saved product's regions and packages */
  packages?: ProductPackagesTree;
}) {
  // Translation
  const t = useTranslations("Products");
  const locale = useLocale();
  const router = useRouter();

  // View or edit (?mode=view comes from the list)
  const [mode, setMode] = useQueryState("mode");
  const isViewMode = Boolean(product) && mode === "view";
  // The open tab is in the URL (?tab=packages after creating a product)
  const [tabParam, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(ALL_TABS).withDefault("content"),
  );

  // Product hooks
  const { isPending: isCreating, createProduct } = useCreateProduct();
  const { isPending: isUpdating, updateProduct } = useUpdateProduct();
  const isPending = isCreating || isUpdating;

  // Schema and form
  const productSchema = useProductSchema();
  const form = useForm<ProductFields>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      kind: product?.kind ?? "TOPUP",
      categoryId: product?.categoryId ?? "",
      nameEn: product?.nameEn ?? "",
      nameAr: product?.nameAr ?? "",
      descriptionEn: product?.descriptionEn ?? "",
      descriptionAr: product?.descriptionAr ?? "",
      contentEn: product?.contentEn ?? "",
      contentAr: product?.contentAr ?? "",
      slug: product?.slug ?? "",
      image: image(product?.imagePath, product?.imageUrl),
      banner: image(product?.bannerPath, product?.bannerUrl),
      cardImage: image(product?.cardImagePath, product?.cardImageUrl),
      isActive: product?.isActive ?? true,
      showOnHome: product?.showOnHome ?? false,
      metaTitleEn: product?.metaTitleEn ?? "",
      metaTitleAr: product?.metaTitleAr ?? "",
      metaDescriptionEn: product?.metaDescriptionEn ?? "",
      metaDescriptionAr: product?.metaDescriptionAr ?? "",
      imageAltEn: product?.imageAltEn ?? "",
      imageAltAr: product?.imageAltAr ?? "",
      tags: product?.tags ?? [],
      regionNoteEn: product?.regionNoteEn ?? "",
      regionNoteAr: product?.regionNoteAr ?? "",
      noteEn: product?.noteEn ?? "",
      noteAr: product?.noteAr ?? "",
      // The store hides the note after the end of this day
      noteEndsOn: product?.noteEndsAt
        ? format(parseISO(product.noteEndsAt), "yyyy-MM-dd")
        : null,
      faqs: product?.faqs ?? [],
      steps: product?.steps ?? [],
      termsEn: product?.termsEn ?? "",
      termsAr: product?.termsAr ?? "",
      checkoutFields: (product?.checkoutFields ?? []).map((f) => ({
        kind: f.kind,
        labelEn: f.labelEn ?? "",
        labelAr: f.labelAr ?? "",
        placeholder: f.placeholder ?? "",
        required: f.required,
      })),
    },
  });

  // Gift cards are delivered as a code: the customer types nothing, so there is no checkout tab
  const kind = useWatch({ control: form.control, name: "kind" });
  const formTabs = FORM_TABS.filter(
    (t) => t !== "checkout" || kind === "TOPUP",
  );
  const tabs: Tab[] = packages ? [...formTabs, "packages"] : formTabs;
  const tab: Tab = tabs.includes(tabParam) ? tabParam : "content";

  // Submit
  function onSubmit({
    image,
    banner,
    cardImage,
    noteEndsOn,
    checkoutFields,
    ...values
  }: ProductFields) {
    const topup = values.kind === "TOPUP";
    const data = {
      ...values,
      // The schema makes sure there is a product picture
      imagePath: image?.path ?? "",
      bannerPath: banner?.path ?? null,
      cardImagePath: cardImage?.path ?? null,
      noteEndsAt: noteEndsOn
        ? endOfDay(parseISO(noteEndsOn)).toISOString()
        : null,
      // Only top-ups ask the customer for anything
      checkoutFields: topup ? checkoutFields : [],
    };
    if (product) updateProduct({ id: product.id, ...data });
    else createProduct(data);
  }

  // A mistake on a tab that isn't showing: open the first tab with one
  function onInvalid(errors: FieldErrors<ProductFields>) {
    const withErrors = new Set(Object.keys(errors).map(tabOf));
    if (!withErrors.has(tab as FormTab))
      void setTab(formTabs.find((t) => withErrors.has(t)) ?? "content");
  }

  // Tabs with a mistake get a red dot
  const errorTabs = new Set(Object.keys(form.formState.errors).map(tabOf));
  const hasError = (tabName: Tab) =>
    tabName !== "packages" && errorTabs.has(tabName);

  const name = product
    ? locale === "ar"
      ? product.nameAr
      : product.nameEn
    : null;

  return (
    <Form {...form}>
      <div className="space-y-6">
        {/* Header */}
        <PageHeader
          breadcrumbs={[
            { label: t("title"), href: `${DASHBOARD_PATH}/products` },
            { label: name ?? t("add_product") },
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
            ) : tab === "packages" ? (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="rounded-lg"
                onClick={() => router.push(`${DASHBOARD_PATH}/products`)}
              >
                {t("back_to_list")}
              </Button>
            ) : (
              <>
                <Button
                  type="submit"
                  form="product-form"
                  disabled={isPending}
                  size="lg"
                  className="rounded-lg"
                >
                  {isPending && <Loader2 className="size-4 animate-spin" />}
                  {product ? t("save") : t("create")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="rounded-lg"
                  onClick={() => router.push(`${DASHBOARD_PATH}/products`)}
                >
                  {t("cancel")}
                </Button>
              </>
            )
          }
        />

        <Tabs
          value={tab}
          onValueChange={(value) => void setTab(value as Tab)}
          className="w-full"
        >
          <TabsList className={pageTabs.list}>
            {tabs.map((tabName) => (
              <TabsTrigger
                key={tabName}
                value={tabName}
                className={pageTabs.trigger}
                indicatorClassName={pageTabs.indicator}
              >
                {t(`tab_${tabName}`)}
                {hasError(tabName) && (
                  <span
                    className="size-1.5 rounded-full bg-error"
                    aria-label={t("tab_has_errors")}
                  />
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* forceMount keeps every tab's fields registered, so a hidden tab's mistakes still show */}
          <form
            id="product-form"
            onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          >
            <TabsContent
              value="content"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <ProductContent
                form={form}
                categories={categories}
                isNew={!product}
                packages={packages}
                onOpenTab={(next) => void setTab(next)}
                disabled={isViewMode}
              />
            </TabsContent>

            <TabsContent
              value="page"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <ProductPageSections form={form} disabled={isViewMode} />
            </TabsContent>

            {kind === "TOPUP" && (
              <TabsContent
                value="checkout"
                forceMount
                className="data-[state=inactive]:hidden"
              >
                <ProductCheckout
                  form={form}
                  offerNeeds={product?.offerNeeds}
                  disabled={isViewMode}
                />
              </TabsContent>
            )}

            <TabsContent
              value="images"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <ProductImages form={form} disabled={isViewMode} />
            </TabsContent>

            <TabsContent
              value="seo"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <ProductSeo
                form={form}
                oldSlugs={product?.oldSlugs ?? []}
                disabled={isViewMode}
                onOpenTab={(next) => void setTab(next)}
              />
            </TabsContent>
          </form>

          {/* Outside the product form: packages save one by one */}
          {product && packages && (
            <TabsContent value="packages">
              <ProductPackages
                productId={product.id}
                productName={product.nameEn}
                productImageUrl={product.imageUrl}
                tree={packages}
                disabled={isViewMode}
              />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </Form>
  );
}
