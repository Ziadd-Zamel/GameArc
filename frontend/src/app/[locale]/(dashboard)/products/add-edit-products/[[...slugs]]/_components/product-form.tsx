"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { endOfDay, format, parseISO } from "date-fns";
import { useIsMutating } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Pencil, Store } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { type FieldErrors, useForm, useWatch } from "react-hook-form";
import PageHeader from "@/components/shared/page-header";
import { pageTabs } from "@/components/shared/page-tabs";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useRouter } from "@/i18n/navigation";
import { PRODUCT_TABS, type ProductFields, useProductSchema } from "@/lib/schemas/product.schema";
import { useCreateProduct, useToggleProduct, useUpdateProduct } from "../../../_hooks/use-product";
import type { ReactNode } from "react";
import type { SteamGamePage } from "@/lib/schemas/steam-game.schema";
import GameExtras from "./game-extras";
import ProductPackages from "./packages/product-packages";
import ProductCheckout from "./product-checkout";
import ProductContent from "./product-content";
import ProductImages from "./product-images";
import ProductPageSections from "./product-page-sections";
import ProductSeo from "./product-seo";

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
const image = (path: string | null | undefined, url: string | null | undefined) =>
  path && url ? { path, url } : null;

export default function ProductForm({
  product,
  categories,
  packages,
  steamEditions,
  newSteamGame,
}: {
  product?: Product;
  categories: CategoryListItem[];
  /** The saved product's regions and packages */
  packages?: ProductPackagesTree;
  /** A Steam game (steam-games/[id]): its editions and prices, first, in place of the packages */
  steamEditions?: ReactNode;
  /** Adding a Steam game: the same form, filled in once a game is chosen */
  newSteamGame?: {
    picker: ReactNode;
    draft: SteamGameDraft | null;
    onAdd: (page: SteamGamePage) => void;
  };
}) {
  // Translation
  const t = useTranslations("Products");
  const ts = useTranslations("SteamGames");
  const locale = useLocale();
  const router = useRouter();
  const steam = Boolean(steamEditions);

  // View or edit (?mode=view comes from the list)
  const [mode, setMode] = useQueryState("mode");
  const isViewMode = Boolean(product) && !steam && mode === "view";
  // The open tab is in the URL (?tab=packages after creating a product)
  const [tabParam, setTab] = useQueryState("tab", parseAsStringLiteral(ALL_TABS));

  // Product hooks
  const { isPending: isCreating, createProduct } = useCreateProduct();
  const { isPending: isUpdating, updateProduct } = useUpdateProduct({ stay: steam });
  const { isPending: isToggling, toggleProduct } = useToggleProduct();
  const isPending = isCreating || isUpdating;
  // What the form opens with, and whether it can be typed in yet
  const saved: Partial<Product> | null | undefined = product ?? newSteamGame?.draft;
  const isLocked = isViewMode || (newSteamGame !== undefined && !newSteamGame.draft);
  // The editions save on their own; the same Save button waits for them
  const isSaving = useIsMutating() > 0;

  // Schema and form
  const productSchema = useProductSchema();
  const form = useForm<ProductFields>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      kind: steam ? "STEAM_GAME" : (product?.kind ?? "TOPUP"),
      // Steam games are always in their own category, which the server sets
      categoryId: product?.categoryId ?? (steam ? "steam-games" : ""),
      nameEn: saved?.nameEn ?? "",
      nameAr: saved?.nameAr ?? "",
      descriptionEn: saved?.descriptionEn ?? "",
      descriptionAr: saved?.descriptionAr ?? "",
      contentEn: saved?.contentEn ?? "",
      contentAr: saved?.contentAr ?? "",
      slug: saved?.slug ?? "",
      image: image(saved?.imagePath, saved?.imageUrl),
      banner: image(saved?.bannerPath, saved?.bannerUrl),
      cardImage: image(saved?.cardImagePath, saved?.cardImageUrl),
      screenshots: saved?.screenshots ?? [],
      isActive: saved?.isActive ?? !steam,
      metaTitleEn: saved?.metaTitleEn ?? "",
      metaTitleAr: saved?.metaTitleAr ?? "",
      metaDescriptionEn: saved?.metaDescriptionEn ?? "",
      metaDescriptionAr: saved?.metaDescriptionAr ?? "",
      imageAltEn: saved?.imageAltEn ?? "",
      imageAltAr: saved?.imageAltAr ?? "",
      tags: saved?.tags ?? [],
      regionNoteEn: saved?.regionNoteEn ?? "",
      regionNoteAr: saved?.regionNoteAr ?? "",
      noteEn: saved?.noteEn ?? "",
      noteAr: saved?.noteAr ?? "",
      // The store hides the note after the end of this day
      noteEndsOn: saved?.noteEndsAt ? format(parseISO(saved.noteEndsAt), "yyyy-MM-dd") : null,
      faqs: saved?.faqs ?? [],
      steps: saved?.steps ?? [],
      termsEn: saved?.termsEn ?? "",
      termsAr: saved?.termsAr ?? "",
      checkoutFields: (product?.checkoutFields ?? []).map((f) => ({
        kind: f.kind,
        labelEn: f.labelEn ?? "",
        labelAr: f.labelAr ?? "",
        placeholder: f.placeholder ?? "",
        required: f.required,
      })),
    },
  });

  // A gift card needs nothing from the customer, and a Steam game always the invite link: no checkout tab
  const kind = useWatch({ control: form.control, name: "kind" });
  const formTabs = FORM_TABS.filter((t) => t !== "checkout" || kind === "TOPUP");
  const tabs: Tab[] = steam ? ["packages", ...formTabs] : packages ? [...formTabs, "packages"] : formTabs;
  const tab: Tab = tabParam && tabs.includes(tabParam) ? tabParam : tabs[0];

  // Submit
  function onSubmit({
    image,
    banner,
    cardImage,
    screenshots,
    noteEndsOn,
    checkoutFields,
    ...values
  }: ProductFields) {
    const data = {
      ...values,
      // The schema makes sure there is a product picture
      imagePath: image?.path ?? "",
      bannerPath: banner?.path ?? null,
      cardImagePath: cardImage?.path ?? null,
      screenshotPaths: screenshots.map((s) => s.path),
      noteEndsAt: noteEndsOn ? endOfDay(parseISO(noteEndsOn)).toISOString() : null,
      // A gift card asks the customer for nothing
      checkoutFields: values.kind === "GIFT_CARD" ? [] : checkoutFields,
    };
    if (newSteamGame) newSteamGame.onAdd(data);
    else if (product) updateProduct({ id: product.id, ...data });
    else createProduct(data);
  }

  // A mistake on a tab that isn't showing: open the first tab with one
  function onInvalid(errors: FieldErrors<ProductFields>) {
    const withErrors = new Set(Object.keys(errors).map(tabOf));
    if (!withErrors.has(tab as FormTab)) void setTab(formTabs.find((t) => withErrors.has(t)) ?? "content");
  }

  // Tabs with a mistake get a red dot
  const errorTabs = new Set(Object.keys(form.formState.errors).map(tabOf));
  const hasError = (tabName: Tab) => tabName !== "packages" && errorTabs.has(tabName);

  // Show or hide a Steam game; the form keeps the same value, so a later save doesn't undo it
  const isActive = useWatch({ control: form.control, name: "isActive" });
  function toggleShown() {
    if (!product) return;
    toggleProduct(
      { id: product.id, field: "isActive", value: !isActive },
      { onSuccess: () => form.setValue("isActive", !isActive) },
    );
  }

  const name = product ? (locale === "ar" ? product.nameAr : product.nameEn) : null;

  return (
    <Form {...form}>
      <div className="space-y-6">
        {/* Header */}
        <PageHeader
          breadcrumbs={[
            steam
              ? { label: t("steam_games"), href: `/steam-games` }
              : { label: t("title"), href: `/products` },
            { label: name ?? (steam ? ts("add_game") : t("add_product")) },
          ]}
          action={
            steam && product ? (
              <>
                <Button
                  type="submit"
                  form={tab === "packages" ? "editions-form" : "product-form"}
                  disabled={isSaving}
                  size="lg"
                  className="rounded-lg"
                >
                  {isSaving && <Loader2 className="size-4 animate-spin" />}
                  {t("save")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="rounded-lg"
                  disabled={isToggling}
                  onClick={toggleShown}
                >
                  {isActive ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  {isActive ? t("steam_hide") : t("steam_show")}
                </Button>
                <Button variant="ghost" size="lg" className="rounded-lg" asChild>
                  <Link href={`/products/preview/${product.id}`}>
                    <Store className="size-4" />
                    {t("preview_store")}
                  </Link>
                </Button>
              </>
            ) : isViewMode ? (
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
            ) : tab === "packages" && !steam ? (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="rounded-lg"
                onClick={() => router.push(`/products`)}
              >
                {t("back_to_list")}
              </Button>
            ) : (
              <>
                <Button
                  type="submit"
                  form="product-form"
                  disabled={isPending || (steam && (isSaving || isLocked))}
                  size="lg"
                  className="rounded-lg"
                >
                  {(isPending || (steam && isSaving)) && <Loader2 className="size-4 animate-spin" />}
                  {steam ? ts("confirm") : product ? t("save") : t("create")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="rounded-lg"
                  onClick={() => router.push(steam ? `/steam-games` : `/products`)}
                >
                  {t("cancel")}
                </Button>
              </>
            )
          }
        />

        {newSteamGame?.picker}

        <Tabs value={tab} onValueChange={(value) => void setTab(value as Tab)} className="w-full">
          <TabsList className={pageTabs.list}>
            {tabs.map((tabName) => (
              <TabsTrigger
                key={tabName}
                value={tabName}
                className={pageTabs.trigger}
                indicatorClassName={pageTabs.indicator}
              >
                {steam && tabName === "packages" ? t("tab_editions") : t(`tab_${tabName}`)}
                {hasError(tabName) && (
                  <span className="size-1.5 rounded-full bg-error" aria-label={t("tab_has_errors")} />
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* forceMount keeps every tab's fields registered, so a hidden tab's mistakes still show */}
          <form id="product-form" onSubmit={form.handleSubmit(onSubmit, onInvalid)}>
            <TabsContent value="content" forceMount className="data-[state=inactive]:hidden">
              <ProductContent
                form={form}
                categories={categories}
                isNew={!product}
                packages={packages}
                onOpenTab={(next) => void setTab(next)}
                disabled={isLocked}
              />
            </TabsContent>

            <TabsContent value="page" forceMount className="data-[state=inactive]:hidden">
              <ProductPageSections form={form} disabled={isLocked} />
            </TabsContent>

            {kind === "TOPUP" && (
              <TabsContent value="checkout" forceMount className="data-[state=inactive]:hidden">
                <ProductCheckout form={form} offerNeeds={product?.offerNeeds} disabled={isLocked} />
              </TabsContent>
            )}

            <TabsContent value="images" forceMount className="data-[state=inactive]:hidden">
              <ProductImages form={form} disabled={isLocked} />
              {steam && <GameExtras form={form} info={saved?.gameInfo ?? null} disabled={isLocked} />}
            </TabsContent>

            <TabsContent value="seo" forceMount className="data-[state=inactive]:hidden">
              <ProductSeo
                form={form}
                oldSlugs={product?.oldSlugs ?? []}
                disabled={isLocked}
                onOpenTab={(next) => void setTab(next)}
              />
            </TabsContent>
          </form>

          {/* Kept mounted, so changes not saved yet stay while another tab is open */}
          {steam && (
            <TabsContent value="packages" forceMount className="data-[state=inactive]:hidden">
              {steamEditions}
            </TabsContent>
          )}

          {/* Outside the product form: packages save one by one */}
          {product && packages && !steam && (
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
