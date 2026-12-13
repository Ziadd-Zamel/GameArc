import { ExternalLink } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import PageHeader from "@/components/shared/page-header";
import { PageErrorState } from "@/components/shared/page-states";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/api/settings.api";
import catchError from "@/lib/utils/catch-error";
import StoreSeoForm from "./store-seo-form";

/** The store page (/store) fills itself (offers, best sellers, newest, every product): only its SEO is set here */
export default async function StorePageManager() {
  // Translation
  const [t, locale] = await Promise.all([
    getTranslations("StoreSeo"),
    getLocale(),
  ]);

  // Settings
  const [settings, error] = await catchError(() => getSettings());

  // Error State
  if (error !== null) return <PageErrorState error={error} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        action={
          <Button variant="outline" size="lg" className="rounded-lg" asChild>
            <a href={`/${locale}/store`} target="_blank" rel="noopener">
              <ExternalLink className="size-4" />
              {t("view_page")}
            </a>
          </Button>
        }
      />
      <StoreSeoForm settings={settings} />
    </div>
  );
}
