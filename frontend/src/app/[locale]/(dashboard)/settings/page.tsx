import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageErrorState } from "@/components/shared/page-states";
import { getSettings } from "@/lib/api/settings.api";
import catchError from "@/lib/utils/catch-error";
import SettingsForm from "./_components/settings-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Settings");
  return { title: t("title") };
}

export default async function Page() {
  const [settings, error] = await catchError(() => getSettings());
  if (error !== null) return <PageErrorState error={error} />;
  return <SettingsForm settings={settings} />;
}
