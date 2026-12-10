import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import PageHeader from "@/components/shared/page-header";
import { PageErrorState } from "@/components/shared/page-states";
import { Button } from "@/components/ui/button";
import { getHomeSlides } from "@/lib/api/home-slide.api";
import { getSettings } from "@/lib/api/settings.api";
import catchError from "@/lib/utils/catch-error";
import ContentForm from "./_components/content-form";
import SlidesManager from "./_components/slides-manager";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StoreContent");
  return { title: t("title") };
}

/** What the store shows: home slides, the announcement bar and the text pages */
export default async function Page() {
  const [t, locale] = await Promise.all([getTranslations("StoreContent"), getLocale()]);
  const [[settings, settingsError], [slides, slidesError]] = await Promise.all([
    catchError(() => getSettings()),
    catchError(() => getHomeSlides()),
  ]);
  if (settingsError !== null) return <PageErrorState error={settingsError} />;
  if (slidesError !== null) return <PageErrorState error={slidesError} />;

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
      <SlidesManager slides={slides} />
      <ContentForm settings={settings} />
    </div>
  );
}
