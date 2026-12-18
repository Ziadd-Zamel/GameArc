import { getTranslations } from "next-intl/server";
import PageHeader from "@/components/shared/page-header";
import { TableErrorState } from "@/components/shared/table/table-states";
import { getOverview } from "@/lib/api/overview.api";
import { getSessionToken } from "@/lib/auth/session";
import catchError from "@/lib/utils/catch-error";
import OverviewView from "./overview/overview-view";

export default async function OverviewPage() {
  // Translation and session (read-only: never getServerSession here, it can rotate the refresh token without saving it)
  const [t, session, [data, error]] = await Promise.all([
    getTranslations("Overview"),
    getSessionToken(),
    catchError(() => getOverview()),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        description={t("welcome", { name: session?.name ?? "" })}
        className="px-5"
      />
      {error !== null ? <TableErrorState error={error} /> : <OverviewView data={data} />}
    </div>
  );
}
