"use client";

import { AlertTriangle, ArrowLeftRight, Loader2, SearchX, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { debounce, parseAsString, useQueryStates } from "nuqs";
import { useMemo, useState, useTransition } from "react";
import { FiSearch } from "react-icons/fi";
import EmptyState from "@/components/shared/empty-state";
import PageHeader from "@/components/shared/page-header";
import { pageTabs } from "@/components/shared/page-tabs";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils/cn";
import RegionFlag from "../../providers/[id]/_components/region-flag";
import CompareRegionSection from "./compare-region";
import ProviderAvatar from "./provider-avatar";

type CompareFilters = {
  search?: string;
  kind: CompareKind;
  inStockOnly: boolean;
  multiOnly: boolean;
};

interface CompareViewProps {
  filters: CompareFilters;
  /** null before anything is searched */
  result: CompareResult | null;
  /** The result's regions after the page's filters, named */
  regions: CompareRegionView[];
  zone: ZonePricing | null;
}

const KINDS: CompareKind[] = ["all", "topups", "gift_cards"];
/** Searches to try on the empty page */
const EXAMPLES = ["PUBG 60", "Free Fire", "Steam Wallet 20", "Razer Gold 10", "PlayStation 50", "Netflix"];

export default function CompareView({ filters, result, regions, zone }: CompareViewProps) {
  const t = useTranslations("Compare");
  const format = useFormatter();

  // Every filter lives in the URL; the server searches again. The transition shows that it's working.
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useQueryStates(
    {
      search: parseAsString,
      kind: parseAsString,
      stock: parseAsString,
      multi: parseAsString,
      region: parseAsString,
    },
    { shallow: false, history: "push", startTransition },
  );

  // The box is typed into freely; the URL follows once typing pauses (2+ characters)
  const [text, setText] = useState(filters.search ?? "");
  // Back/forward or an example changed the search: show it in the box
  const [shownSearch, setShownSearch] = useState(filters.search);
  if (shownSearch !== filters.search) {
    setShownSearch(filters.search);
    if ((filters.search ?? "") !== text.trim()) setText(filters.search ?? "");
  }
  const searchFor = (value: string, { now = false } = {}) => {
    setText(value);
    const trimmed = value.trim();
    if (trimmed.length === 1) return;
    void setQuery(
      // A new search shows every region again
      { search: trimmed || null, region: null },
      { limitUrlUpdates: now ? undefined : debounce(400) },
    );
  };

  // One region picked from the chips: a filter of what's on the page, no new search
  const picked = regions.find((r) => r.code === query.region) ?? null;
  const shown = picked ? [picked] : regions;
  const pickRegion = (code: string | null) => void setQuery({ region: code }, { shallow: true });

  const stats = useMemo(() => providerStats(result?.providers ?? [], regions), [result, regions]);
  const packCount = regions.reduce((n, r) => n + r.packs.length, 0);

  return (
    <div className="relative">
      <PageHeader title={t("title")} description={t("description")} />

      {/* Search and filters */}
      <div className="mt-4 flex flex-col gap-4 rounded-2xl bg-surface-raised p-4">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            searchFor(text, { now: true });
          }}
          className="relative"
        >
          <Input
            type="search"
            autoFocus
            value={text}
            onChange={(e) => searchFor(e.target.value)}
            placeholder={t("search_placeholder")}
            aria-label={t("search_label")}
            radius="lg"
            className="h-14 ps-12 pe-12 text-base [&::-webkit-search-cancel-button]:hidden"
            startIcon={
              isPending ? (
                <Loader2 className="size-5 animate-spin text-brand-primary" />
              ) : (
                <FiSearch className="size-5 text-weaker" />
              )
            }
          />
          {text ? (
            <button
              type="button"
              onClick={() => searchFor("", { now: true })}
              aria-label={t("clear")}
              className="absolute end-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-weaker hover:bg-surface-neutral hover:text-strong"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </form>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={filters.kind}
            onValueChange={(value) => void setQuery({ kind: value === "all" ? null : value })}
          >
            <TabsList className={cn(pageTabs.list, "mb-0 bg-surface-neutral")}>
              {KINDS.map((kind) => (
                <TabsTrigger
                  key={kind}
                  value={kind}
                  className={pageTabs.trigger}
                  indicatorClassName={pageTabs.indicator}
                >
                  {t(`kinds.${kind}`)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <SwitchFilter
              id="compare-stock"
              label={t("in_stock_only")}
              checked={filters.inStockOnly}
              onChange={(on) => void setQuery({ stock: on ? "in" : null })}
            />
            <SwitchFilter
              id="compare-multi"
              label={t("multi_only")}
              checked={filters.multiOnly}
              onChange={(on) => void setQuery({ multi: on ? "1" : null })}
            />
          </div>
        </div>
      </div>

      <div className={cn("transition-opacity", isPending && "pointer-events-none opacity-60")}>
        {!result ? (
          <EmptyState
            className="mt-4"
            icon={ArrowLeftRight}
            title={t("start_title")}
            description={t("start_description")}
            action={<Examples onPick={(value) => searchFor(value, { now: true })} />}
          />
        ) : regions.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={SearchX}
            title={t("no_results_title")}
            description={filters.multiOnly ? t("no_results_multi") : t("no_results_description")}
            action={<Examples onPick={(value) => searchFor(value, { now: true })} />}
          />
        ) : (
          <>
            {/* What came back, and each provider's share of it */}
            <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-surface-raised p-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-sm text-weak">
                {t.rich("summary", {
                  packs: format.number(packCount),
                  regions: format.number(regions.length),
                  search: result.search,
                  b: (chunks) => <span className="font-bold text-strong">{chunks}</span>,
                })}
              </p>
              <ul className="flex flex-wrap gap-2">
                {stats.map((s) => (
                  <li
                    key={s.provider.id}
                    className="flex items-center gap-2 rounded-xl bg-surface-neutral py-1.5 ps-1.5 pe-3 text-xs"
                    title={
                      s.provider.lastSyncedAt
                        ? t("last_sync", {
                            time: format.dateTime(new Date(s.provider.lastSyncedAt), {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }),
                          })
                        : undefined
                    }
                  >
                    <ProviderAvatar name={s.provider.name} />
                    <span className="font-semibold text-strong">{s.provider.name}</span>
                    <span className="text-weaker">{t("packs_count", { count: s.packs })}</span>
                    {s.cheapest > 0 ? (
                      <span className="rounded-md bg-brand-secondary-strong px-1.5 py-0.5 font-semibold text-on-cta">
                        {t("cheapest_count", { count: s.cheapest })}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>

            {result.truncated ? (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-warning-weakest px-4 py-2.5 text-sm text-warning">
                <AlertTriangle className="size-4 shrink-0" />
                {t("truncated")}
              </p>
            ) : null}

            {/* Jump to one region */}
            {regions.length > 1 ? (
              <nav aria-label={t("regions")} className="mt-4 flex gap-2 overflow-x-auto pb-1">
                <RegionChip active={!picked} onClick={() => pickRegion(null)}>
                  {t("all_regions")}
                  <Count value={packCount} active={!picked} />
                </RegionChip>
                {regions.map((r) => (
                  <RegionChip
                    key={r.code}
                    active={picked?.code === r.code}
                    onClick={() => pickRegion(r.code)}
                  >
                    <RegionFlag region={r.label} className="h-4 w-6 min-w-6 rounded-sm text-[8px]" />
                    <span className="whitespace-nowrap">{r.label.name}</span>
                    <Count value={r.packs.length} active={picked?.code === r.code} />
                  </RegionChip>
                ))}
              </nav>
            ) : null}

            <div className="mt-4 flex flex-col gap-4">
              {shown.map((region) => (
                <CompareRegionSection
                  key={region.code}
                  region={region}
                  providers={result.providers}
                  zone={zone}
                  // A region picked on its own shows all of its packs
                  expanded={Boolean(picked)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Per provider: packs it sells here, and packs where it's the cheapest of two or more providers */
function providerStats(providers: CompareProvider[], regions: CompareRegionView[]) {
  return providers
    .map((provider) => {
      let packs = 0;
      let cheapest = 0;
      for (const region of regions) {
        for (const p of region.packs) {
          if (p.providerIds.includes(provider.id)) packs++;
          const best = p.offers[0];
          if (p.providerIds.length > 1 && best?.inStock && best.providerId === provider.id) cheapest++;
        }
      }
      return { provider, packs, cheapest };
    })
    .sort((a, b) => b.cheapest - a.cheapest || b.packs - a.packs);
}

function RegionChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-brand-secondary-strong font-semibold text-on-cta"
          : "bg-surface-raised text-weak hover:bg-brand-primary-weakest hover:text-brand-primary",
      )}
    >
      {children}
    </button>
  );
}

function Count({ value, active }: { value: number; active: boolean }) {
  const format = useFormatter();
  return (
    <span
      className={cn(
        "rounded-md px-1.5 text-xs font-semibold",
        active ? "bg-black/10 text-on-cta" : "bg-surface-neutral text-weaker",
      )}
    >
      {format.number(value)}
    </span>
  );
}

function SwitchFilter({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-strong">
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      {label}
    </label>
  );
}

function Examples({ onPick }: { onPick: (value: string) => void }) {
  const t = useTranslations("Compare");
  return (
    <div className="mt-2 flex flex-col items-center gap-2">
      <span className="text-xs text-weaker">{t("try")}</span>
      <div className="flex flex-wrap justify-center gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            dir="ltr"
            onClick={() => onPick(example)}
            className="rounded-full bg-surface-neutral px-3 py-1.5 text-sm font-medium text-strong transition-colors hover:bg-brand-primary-weakest hover:text-brand-primary"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
