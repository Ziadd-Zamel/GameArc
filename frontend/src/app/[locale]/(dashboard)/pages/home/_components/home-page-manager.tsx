import { ExternalLink } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import PageHeader from "@/components/shared/page-header";
import { PageErrorState } from "@/components/shared/page-states";
import { Button } from "@/components/ui/button";
import { getCategories } from "@/lib/api/category.api";
import { getHomePage } from "@/lib/api/home-page.api";
import { getHomeSlides } from "@/lib/api/home-slide.api";
import { getProducts } from "@/lib/api/product.api";
import { getSettings } from "@/lib/api/settings.api";
import catchError from "@/lib/utils/catch-error";
import AnnouncementForm from "./announcement-form";
import FaqsManager from "./faqs-manager";
import HomeSeoForm from "./home-seo-form";
import SectionPicker from "./section-picker";
import SlidesManager from "./slides-manager";

const toPick = (
  p: {
    id: string;
    nameEn: string;
    nameAr: string;
    isActive: boolean;
    imageUrl: string | null;
  },
  kind: ProductKind | null,
): HomePick => ({
  id: p.id,
  nameEn: p.nameEn,
  nameAr: p.nameAr,
  isActive: p.isActive,
  kind,
  imageUrl: p.imageUrl,
});

export default async function HomePageManager() {
  // Translation
  const [t, locale] = await Promise.all([
    getTranslations("HomePage"),
    getLocale(),
  ]);

  // Everything the page manages, and what can be picked (the API returns at most 100 a page)
  const [
    [home, homeError],
    [slides, slidesError],
    [settings, settingsError],
    [products, productsError],
    [categories, categoriesError],
  ] = await Promise.all([
    catchError(() => getHomePage()),
    catchError(() => getHomeSlides()),
    catchError(() => getSettings()),
    catchError(() => getProducts({ per_page: 100 })),
    catchError(() => getCategories({ per_page: 100 })),
  ]);

  // Error State
  const error =
    homeError ??
    slidesError ??
    settingsError ??
    productsError ??
    categoriesError;
  if (error !== null) return <PageErrorState error={error} />;

  // What each section may pick
  const allProducts = products!.data.map((p) => toPick(p, p.kind));
  const options: Record<HomeSectionKey, HomePick[]> = {
    categories: categories!.data.map((c) => toPick(c, null)),
    topups: allProducts.filter((p) => p.kind === "TOPUP"),
    popular: allProducts,
    "gift-cards": allProducts.filter((p) => p.kind === "GIFT_CARD"),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        action={
          <Button variant="outline" size="lg" className="rounded-lg" asChild>
            <a href={`/${locale}`} target="_blank" rel="noopener">
              <ExternalLink className="size-4" />
              {t("view_store")}
            </a>
          </Button>
        }
      />
      {/* Top of the page: the announcement bar and the banner */}
      <AnnouncementForm settings={settings!} />
      <SlidesManager slides={slides!} />
      {/* The hand-picked sections, in the order the store shows them */}
      {home!.sections.map((section) => (
        <SectionPicker
          key={section.key}
          section={section}
          options={options[section.key]}
        />
      ))}
      <FaqsManager faqs={home!.faqs} />
      <HomeSeoForm seo={home!.seo} />
    </div>
  );
}
