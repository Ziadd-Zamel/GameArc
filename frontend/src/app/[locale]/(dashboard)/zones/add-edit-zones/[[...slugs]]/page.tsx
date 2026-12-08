import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getZoneById } from "@/lib/api/zone.api";
import catchError from "@/lib/utils/catch-error";
import ZoneForm from "./_components/zone-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slugs?: string[] }>;
}): Promise<Metadata> {
  const [t, { slugs }] = await Promise.all([getTranslations("Zones"), params]);
  return { title: slugs?.[0] ? t("edit_title") : t("add_zone") };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slugs?: string[] }>;
}) {
  // Resolve params: no id = add, an id = view / edit
  const resolvedParams = await params;
  const zoneId = resolvedParams.slugs?.[0];

  if (!zoneId) return <ZoneForm />;

  // Fetch the zone (edit mode only)
  const [zone, error] = await catchError(() => getZoneById(zoneId));
  if (error !== null) {
    const t = await getTranslations("Zones");
    return (
      <PageErrorState
        error={error}
        backHref="/zones"
        backLabel={t("back_to_list")}
      />
    );
  }

  return <ZoneForm zone={zone} />;
}
