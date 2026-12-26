import { getTranslations } from "next-intl/server";
import FilterSearch from "@/components/shared/filters/filter-search";
import PageHeader from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import TablePagination from "@/components/shared/table/table-pagination";
import { TableErrorState } from "@/components/shared/table/table-states";
import { getReadySteamGames, searchSteamGames } from "@/lib/api/steam-game.api";
import catchError from "@/lib/utils/catch-error";
import AddGame from "./add-game";

/** Find a game at the supplier, choose its editions and the profit, save */
export default async function AddGamePage({ page, search }: { page: number; search?: string }) {
  const t = await getTranslations("SteamGames");
  const [found, error] = search
    ? await catchError(() => searchSteamGames({ search, page }))
    : await catchError(() => getReadySteamGames());
  const meta = found?.meta;
  // Of the ready games, the ones not added yet come first
  const games = search
    ? (found?.data ?? [])
    : (found?.data ?? []).toSorted((a, b) => Number(Boolean(a.product)) - Number(Boolean(b.product)));

  return (
    <div className="space-y-4">
      <PageHeader breadcrumbs={[{ label: t("title"), href: "/steam-games" }, { label: t("add_game") }]} />

      {error !== null ? (
        <>
          <FilterSearch inputPlaceholder="SteamGames.search" />
          <TableErrorState error={error} />
        </>
      ) : (
        <AddGame games={games}>
          <SectionCard title={t("find_title")}>
            <div className="space-y-2">
              <FilterSearch inputPlaceholder="SteamGames.search" />
              <p className="text-xs leading-5 text-weaker">{t("find_hint")}</p>
            </div>
          </SectionCard>
          <div>
            <h3 className="text-base font-semibold text-strong">
              {meta ? t("results", { count: meta.total }) : t("ready_title")}
            </h3>
            {meta?.total ? null : (
              <p className="text-sm text-weaker">{meta ? t("no_results") : t("ready_hint")}</p>
            )}
          </div>
        </AddGame>
      )}

      {meta && meta.total > meta.limit ? (
        <TablePagination
          pagination={{ currentPage: page, limit: meta.limit }}
          totalPages={Math.min(100, Math.ceil(meta.total / meta.limit))}
          hidePageRows
        />
      ) : null}
    </div>
  );
}
