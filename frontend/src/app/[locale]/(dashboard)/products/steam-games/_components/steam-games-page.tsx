import { getTranslations } from "next-intl/server";
import FilterSearch from "@/components/shared/filters/filter-search";
import PageHeader from "@/components/shared/page-header";
import TablePagination from "@/components/shared/table/table-pagination";
import { TableErrorState } from "@/components/shared/table/table-states";
import { getReadySteamGames, searchSteamGames } from "@/lib/api/steam-game.api";
import catchError from "@/lib/utils/catch-error";
import RefreshButton from "./refresh-button";
import SteamGameCard from "./steam-game-card";

/** The games whose pages are written; with a search, the supplier's games */
export default async function SteamGamesPage({ page, search }: { page: number; search?: string }) {
  const t = await getTranslations("SteamGames");
  const [found, error] = search
    ? await catchError(() => searchSteamGames({ search, page }))
    : await catchError(() => getReadySteamGames());
  const meta = found?.meta;

  return (
    <div className="space-y-4">
      <PageHeader title={t("title")} description={t("description")} action={<RefreshButton />} />
      <FilterSearch inputPlaceholder="SteamGames.search" />

      {error !== null ? (
        <TableErrorState error={error} />
      ) : (
        <>
          <div>
            <h3 className="text-base font-semibold text-strong">
              {meta ? t("results", { count: meta.total }) : t("ready_title")}
            </h3>
            {meta && meta.total > 0 ? null : (
              <p className="text-sm text-weaker">{meta ? t("no_results") : t("ready_hint")}</p>
            )}
          </div>
          <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {found.data.map((game) => (
              <SteamGameCard key={game.appId} game={game} />
            ))}
          </ul>
          {meta && meta.total > meta.limit ? (
            <TablePagination
              pagination={{ currentPage: page, limit: meta.limit }}
              totalPages={Math.min(100, Math.ceil(meta.total / meta.limit))}
              hidePageRows
            />
          ) : null}
        </>
      )}
    </div>
  );
}
