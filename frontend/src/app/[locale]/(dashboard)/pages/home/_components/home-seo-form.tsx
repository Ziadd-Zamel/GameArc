"use client";

import SeoForm from "@/components/shared/form/seo-form";
import { useSaveHomeSeo } from "../_hooks/use-home-page";

/** What Google and shared links show for the store home page */
export default function HomeSeoForm({ seo }: { seo: HomeSeo }) {
  // SEO hook
  const { isPending, saveHomeSeo } = useSaveHomeSeo();

  return (
    <SeoForm
      initial={{
        metaTitleAr: seo.homeMetaTitleAr ?? "",
        metaTitleEn: seo.homeMetaTitleEn ?? "",
        metaDescriptionAr: seo.homeMetaDescriptionAr ?? "",
        metaDescriptionEn: seo.homeMetaDescriptionEn ?? "",
      }}
      isPending={isPending}
      onSave={(v, done) =>
        saveHomeSeo(
          {
            homeMetaTitleAr: v.metaTitleAr,
            homeMetaTitleEn: v.metaTitleEn,
            homeMetaDescriptionAr: v.metaDescriptionAr,
            homeMetaDescriptionEn: v.metaDescriptionEn,
          },
          { onSuccess: done },
        )
      }
    />
  );
}
