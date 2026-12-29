import { Gamepad2, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import FilterSearch from "@/components/shared/filters/filter-search";
import FilterSelect from "@/components/shared/filters/filter-select";
import PageHeader from "@/components/shared/page-header";
import TablePagination from "@/components/shared/table/table-pagination";
import { TableEmptyState, TableErrorState } from "@/components/shared/table/table-states";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getAddedSteamGames } from "@/lib/api/steam-game.api";
import catchError from "@/lib/utils/catch-error";
import AddReadyButton from "./add-ready-button";
import AddedGameRow from "./added-game-row";
import RefreshButton from "./refresh-button";

// Status filter options (URL param: status)
const STATUS_ITEMS = [
  { label: "SteamGames.all_statuses", value: "all" },
  { label: "SteamGames.shown", value: "active" },
  { label: "SteamGames.hidden", value: "inactive" },
];

interface SteamGamesPageProps {
  page: number;
  per_page: number;
  search?: string;
  status?: ProductStatus;
}

/** The Steam games in the store */
export default async function SteamGamesPage({ page, per_page, search, status }: SteamGamesPageProps) {
  const t = await getTranslations("SteamGames");
  const [games, error] = await catchError(() => getAddedSteamGames({ page, per_page, search, status }));

  // Error state
  if (error !== null) return <TableErrorState error={error} />;

  const { total, totalPages } = games.meta;
  const filtered = Boolean(search || status);
  const addButton = (
    <Button size="md" className="rounded-lg" asChild>
      <Link href="/steam-games/add">
        <Plus className="size-4" />
        {t("add_game")}
      </Link>
    </Button>
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("title")}
        description={t("results", { count: total })}
        action={
          <>
            {addButton}
            <AddReadyButton />
            {total > 0 ? <RefreshButton /> : null}
          </>
        }
      />

      {total > 0 || filtered ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <FilterSearch inputPlaceholder="SteamGames.search" />
          <FilterSelect filterItems={STATUS_ITEMS} filterName="status" placeholder={t("all_statuses")} />
        </div>
      ) : null}

      {total === 0 ? (
        <div className="flex flex-col items-center rounded-2xl bg-surface-raised pb-12">
          <TableEmptyState
            icon={<Gamepad2 />}
            title={t(filtered ? "none_found" : "empty_title")}
            description={t(filtered ? "none_found_hint" : "empty_hint")}
            className="pb-6"
          />
          {filtered ? null : addButton}
        </div>
      ) : (
        <ul className="space-y-3">
          {games.data.map((game) => (
            <AddedGameRow key={game.id} game={game} />
          ))}
        </ul>
      )}

      {total > per_page ? (
        <TablePagination pagination={{ currentPage: page, limit: per_page }} totalPages={totalPages} />
      ) : null}
    </div>
  );
}
