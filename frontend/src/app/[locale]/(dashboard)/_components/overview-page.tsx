import { LayoutDashboard } from "lucide-react";
import { getTranslations } from "next-intl/server";
import EmptyState from "@/components/shared/empty-state";
import PageHeader from "@/components/shared/page-header";
import { getSessionToken } from "@/lib/auth/session";

export default async function OverviewPage() {
  // Translation and session (read-only: never getServerSession here, it can rotate the refresh token without saving it)
  const [t, session] = await Promise.all([getTranslations("Overview"), getSessionToken()]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <PageHeader title={t("title")} description={t("welcome", { name: session?.name ?? "" })} className="px-5" />

      {/* Modules land here as they are built */}
      <EmptyState icon={LayoutDashboard} title={t("empty_title")} description={t("empty_description")} />
    </div>
  );
}
