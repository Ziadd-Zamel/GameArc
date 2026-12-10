"use client";

import SeoForm from "@/components/shared/form/seo-form";
import { useSaveStoreSeo } from "../_hooks/use-store-seo";

/** What Google and shared links show for the store page */
export default function StoreSeoForm({
  settings,
}: {
  settings: StoreSettings;
}) {
  // SEO hook
  const { isPending, saveStoreSeo } = useSaveStoreSeo();

  return (
    <SeoForm
      initial={{
        metaTitleAr: settings.storeMetaTitleAr ?? "",
        metaTitleEn: settings.storeMetaTitleEn ?? "",
        metaDescriptionAr: settings.storeMetaDescriptionAr ?? "",
        metaDescriptionEn: settings.storeMetaDescriptionEn ?? "",
      }}
      isPending={isPending}
      onSave={(v, done) =>
        saveStoreSeo(
          {
            storeMetaTitleAr: v.metaTitleAr,
            storeMetaTitleEn: v.metaTitleEn,
            storeMetaDescriptionAr: v.metaDescriptionAr,
            storeMetaDescriptionEn: v.metaDescriptionEn,
          },
          { onSuccess: done },
        )
      }
    />
  );
}
