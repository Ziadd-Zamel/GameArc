"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import type { ReactNode } from "react";
import TablePagination from "@/components/shared/table/table-pagination";
import { Button } from "@/components/ui/button";
import CatalogFilters from "./catalog-filters";
import { ItemImage } from "./catalog-cells";
import type { CatalogGroup } from "./catalog-groups";
import CatalogRegions from "./catalog-regions";
import RegionFlag from "./region-flag";

type CatalogItemsProps = {
  /** The picked game/brand, when it's on the side list's current page */
  group: CatalogGroup | null;
  /** Its name when it isn't (e.g. the list was searched) */
  fallbackName?: string;
  meta: Paginated<unknown>["meta"] | null;
  pagination: { currentPage: number; limit: number };
  /** The game's / brand's regions, picked before its items */
  regions?: CatalogRegion[];
  selectedRegion?: string | null;
  children: ReactNode;
};

/** The items of the picked game/brand, as a grid of cards. */
export default function CatalogItems({
  group,
  fallbackName,
  meta,
  pagination,
  regions,
  selectedRegion = null,
  children,
}: CatalogItemsProps) {
  const t = useTranslations("Providers");
  const locale = useLocale();
  const [, setQuery] = useQueryStates(
    { region: parseAsString, page: parseAsString, search: parseAsString },
    { shallow: false },
  );

  const region = regions?.find((r) => r.key === selectedRegion) ?? null;
  // Back to the region tiles; pointless when the brand has only the one region
  const canPickRegion = Boolean(selectedRegion && regions && regions.length > 1);
  const BackIcon = locale === "ar" ? ArrowRight : ArrowLeft;

  if (!meta && !regions) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-border-default text-sm text-weaker">
        {t("pick_group")}
      </div>
    );
  }

  const name = group?.name ?? fallbackName ?? "";

  return (
    <section className="min-w-0">
      {/* The picked game/brand */}
      <div className="flex items-center gap-3">
        <ItemImage src={group?.imageUrl ?? null} alt={name} />
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-strong">{name}</h3>
          {group ? (
            <p className="text-xs text-weaker">
              {t("group_counts", { total: group.total, inStock: group.inStock })}
            </p>
          ) : null}
        </div>
      </div>

      {/* The picked region and the way back to the others (none when it is the only one) */}
      {canPickRegion ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {canPickRegion ? (
            <Button
              type="button"
              variant="outline"
              size="md"
              className="rounded-lg"
              onClick={() => void setQuery({ region: null, page: null, search: null })}
            >
              <BackIcon className="size-4" />
              {t("all_regions")}
            </Button>
          ) : null}
          <span className="inline-flex items-center gap-2 rounded-lg bg-brand-secondary-weakest px-3 py-1.5 text-sm font-semibold text-strong ring-1 ring-brand-secondary-strong">
            {region ? <RegionFlag region={region} className="h-5 w-7" /> : null}
            {region?.name ?? selectedRegion}
          </span>
        </div>
      ) : null}

      <CatalogFilters />

      {!meta ? (
        <CatalogRegions regions={regions ?? []} />
      ) : meta.total === 0 ? (
        <p className="py-12 text-center text-sm text-weaker">{t("no_items")}</p>
      ) : (
        <>
          <p className="mb-3 text-xs text-weaker">{t("items_count", { count: meta.total })}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
          {meta.totalPages > 1 ? (
            <div className="mt-4">
              <TablePagination pagination={pagination} totalPages={meta.totalPages} />
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
