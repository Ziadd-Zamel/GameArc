"use client";

import { useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import RegionFlag from "./region-flag";

/** The regions of the picked brand / game. Picking one opens its items. */
export default function CatalogRegions({ regions }: { regions: CatalogRegion[] }) {
  const t = useTranslations("Providers");
  const [, setQuery] = useQueryStates(
    { region: parseAsString, page: parseAsString, search: parseAsString },
    { shallow: false },
  );

  if (regions.length === 0) {
    return <p className="py-12 text-center text-sm text-weaker">{t("no_items")}</p>;
  }

  return (
    <>
      <p className="mb-3 text-xs text-weaker">{t("pick_region", { count: regions.length })}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {regions.map((region) => (
          <button
            key={region.key}
            type="button"
            onClick={() => void setQuery({ region: region.key, page: null, search: null })}
            className="flex items-center gap-3 rounded-xl border border-border-default p-3 text-start transition-colors hover:border-brand-secondary-strong hover:bg-brand-secondary-weakest"
          >
            <RegionFlag region={region} />
            <span className="min-w-0">
              <span className="line-clamp-2 text-sm font-semibold leading-snug text-strong">
                {region.name}
              </span>
              <span className="block text-xs text-weaker">
                {t("group_counts", { total: region.total, inStock: region.inStock })}
              </span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
