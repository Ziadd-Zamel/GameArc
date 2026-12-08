"use client";

import { useEffect } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { debounce, parseAsString, useQueryStates } from "nuqs";
import { FiSearch, FiStar, FiTrendingUp } from "react-icons/fi";
import TablePagination from "@/components/shared/table/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import { ItemImage } from "./catalog-cells";

export type CatalogGroup = CatalogGroupCounts & {
  /** Game id or brand name: the value of the `group` URL param */
  key: string;
  name: string;
  imageUrl: string | null;
};

type CatalogGroupsProps = {
  groups: CatalogGroup[];
  meta: Paginated<unknown>["meta"];
  selected: string | null;
  /** Only providers that tag games / brands as popular or trending get the filter */
  showPopularFilter: boolean;
  /** "Games" or "Brands" */
  title: string;
};

/** The games (top-ups) or brands (gift cards) to browse by. Picking one opens its items. */
export default function CatalogGroups({
  groups,
  meta,
  selected,
  showPopularFilter,
  title,
}: CatalogGroupsProps) {
  const t = useTranslations("Providers");
  const format = useFormatter();

  // A new pick starts the item list from scratch; a new search also drops the pick
  const [query, setQuery] = useQueryStates(
    {
      group: parseAsString,
      group_search: parseAsString,
      group_filter: parseAsString,
      group_page: parseAsString,
      region: parseAsString,
      page: parseAsString,
      per_page: parseAsString,
      search: parseAsString,
    },
    { shallow: false },
  );

  // A link from another provider can carry the filter: with nothing tagged here it would hide every game
  const staleFilter = !showPopularFilter && query.group_filter !== null;
  useEffect(() => {
    if (staleFilter) void setQuery({ group_filter: null, group_page: null });
  }, [staleFilter, setQuery]);

  return (
    <aside className="flex flex-col gap-3 rounded-xl border border-border-default p-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-bold text-strong">{title}</h3>
        <span className="text-xs text-weaker">{format.number(meta.total)}</span>
      </div>

      <Input
        type="text"
        value={query.group_search ?? ""}
        onChange={(e) =>
          void setQuery(
            {
              group_search: e.target.value || null,
              group_page: null,
              group: null,
              region: null,
              page: null,
              search: null,
            },
            { limitUrlUpdates: debounce(250) },
          )
        }
        placeholder={t("search_groups")}
        inputSize="dashboard"
        radius="sm"
        startIcon={<FiSearch className="text-weaker" size={16} />}
      />

      {showPopularFilter ? (
        <div
          className="grid grid-cols-2 gap-1 rounded-lg bg-surface-neutral p-1"
          role="group"
        >
          {(
            [
              { value: null, label: t("filter_all") },
              { value: "popular", label: t("filter_popular") },
            ] as const
          ).map((option) => {
            const active =
              (query.group_filter === "popular" ? "popular" : null) ===
              option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() =>
                  void setQuery({
                    group_filter: option.value,
                    group_page: null,
                    group: null,
                    region: null,
                    page: null,
                    search: null,
                  })
                }
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-secondary-500 text-on-cta shadow-sm dark:bg-brand-primary-strong dark:text-on-accent"
                    : "text-weaker hover:text-strong",
                )}
                aria-pressed={active}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Padding keeps the selected item's ring from being clipped by the scroll edge */}
      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-1 py-1">
        {groups.length === 0 ? (
          <p className="py-8 text-center text-sm text-weaker">
            {t("no_groups")}
          </p>
        ) : (
          groups.map((group) => {
            const active = group.key === selected;
            return (
              <button
                key={group.key}
                type="button"
                onClick={() =>
                  void setQuery({
                    group: group.key,
                    region: null,
                    page: null,
                    per_page: null,
                    search: null,
                  })
                }
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg p-2 text-start transition-colors",
                  active
                    ? "bg-brand-secondary-weakest ring-1 ring-brand-secondary-strong dark:bg-brand-primary-weakest dark:ring-brand-primary-weak"
                    : "hover:bg-surface-neutral",
                )}
                aria-current={active ? "true" : undefined}
              >
                <ItemImage src={group.imageUrl} alt={group.name} />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-sm font-semibold",
                      active
                        ? "text-on-cta dark:text-strong"
                        : "text-strong",
                    )}
                  >
                    {group.name}
                  </span>
                  <span className="block text-xs text-weaker">
                    {t("group_counts", {
                      total: group.total,
                      inStock: group.inStock,
                    })}
                  </span>
                  {group.popular || group.trending ? (
                    <span className="mt-1 flex flex-wrap gap-1">
                      {group.popular ? (
                        <Badge
                          variant="secondary"
                          tone="subtle"
                          shape="rounded"
                          className="h-5 px-1.5"
                          leftIcon={<FiStar />}
                        >
                          {t("popular")}
                        </Badge>
                      ) : null}
                      {group.trending ? (
                        <Badge
                          variant="warning"
                          tone="subtle"
                          shape="rounded"
                          className="h-5 px-1.5"
                          leftIcon={<FiTrendingUp />}
                        >
                          {t("trending")}
                        </Badge>
                      ) : null}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })
        )}
      </div>

      {meta.totalPages > 1 ? (
        <TablePagination
          pagination={{ currentPage: meta.page, limit: meta.limit }}
          totalPages={meta.totalPages}
          hidePageRows
          paramNames={{ page: "group_page", perPage: "group_per_page" }}
        />
      ) : null}
    </aside>
  );
}
