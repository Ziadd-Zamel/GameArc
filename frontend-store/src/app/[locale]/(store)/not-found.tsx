import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/*
 * Any address the store does not have (a wrong link, a product that was removed), inside the store's own header,
 * menu and footer. The 404 title is set here; Next marks 404 answers noindex by itself.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return { title: { absolute: t("notFoundTitle") } };
}

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    <div className="container-page flex flex-1 flex-col items-center justify-center py-8 lg:py-16">
      <CatalogueState
        illustration="search"
        titleAs="h1"
        title={t("title")}
        description={t("description")}
        action={
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link href="/shop" className={buttonVariants({ size: "lg" })}>
              {t("shop")}
            </Link>
            <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>
              {t("home")}
            </Link>
          </div>
        }
      />
    </div>
  );
}
