import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getRegionById } from "@/lib/api/region.api";
import catchError from "@/lib/utils/catch-error";
import RegionForm from "./_components/region-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slugs?: string[] }>;
}): Promise<Metadata> {
  const [t, { slugs }] = await Promise.all([
    getTranslations("Regions"),
    params,
  ]);
  return { title: slugs?.[0] ? t("edit_title") : t("add_region") };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slugs?: string[] }>;
}) {
  // Resolve params: no id = add, an id = view / edit
  const resolvedParams = await params;
  const regionId = resolvedParams.slugs?.[0];

  if (!regionId) return <RegionForm />;

  // Fetch the region (edit mode only)
  const [region, error] = await catchError(() => getRegionById(regionId));
  if (error !== null) {
    const t = await getTranslations("Regions");
    return (
      <PageErrorState
        error={error}
        backHref="/regions"
        backLabel={t("back_to_list")}
      />
    );
  }

  return <RegionForm region={region} />;
}
