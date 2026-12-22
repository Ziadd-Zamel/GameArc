"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/* A page that broke while loading: the store's header and footer stay, with a way to try again. No technical text. */
export default function StoreError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("PageError");
  React.useEffect(() => console.error(error), [error]);
  return (
    <div className="container-page flex flex-1 flex-col items-center justify-center py-8 lg:py-16">
      <CatalogueState
        illustration="connection"
        title={t("title")}
        description={t("description")}
        action={
          <div className="flex flex-wrap justify-center gap-2.5">
            <Button size="lg" onClick={() => retry()}>
              {t("retry")}
            </Button>
            <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>
              {t("home")}
            </Link>
          </div>
        }
      />
    </div>
  );
}
