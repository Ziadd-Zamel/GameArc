"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";

const TRIES = 6;
const EVERY_MS = 2_000;

/** In place of a prebuilt page's content when it has none yet (just deployed): asks for it again until it comes */
export default function ReloadPage() {
  const t = useTranslations("PageError");
  const router = useRouter();
  const [tries, setTries] = React.useState(0);
  const waiting = tries < TRIES;

  React.useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      router.refresh();
      setTries((n) => n + 1);
    }, EVERY_MS);
    return () => clearTimeout(timer);
  }, [tries, waiting, router]);

  return (
    <div className="container-page flex min-h-[50vh] flex-1 flex-col items-center justify-center py-8">
      {waiting ? (
        <Spinner className="size-8" />
      ) : (
        <CatalogueState
          illustration="connection"
          title={t("title")}
          description={t("description")}
          action={
            <Button size="lg" onClick={() => setTries(0)}>
              {t("retry")}
            </Button>
          }
        />
      )}
    </div>
  );
}
