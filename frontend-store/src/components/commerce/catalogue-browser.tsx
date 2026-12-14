"use client";

import { Gift, SlidersHorizontal, Zap } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Chip, ChipGroup, RemovableChip } from "@/components/ds/badge";
import { Button } from "@/components/ds/button";
import { BottomSheet } from "@/components/ds/dialog";
import { Count } from "@/components/ds/display";
import { Select } from "@/components/ds/select";
import { EmptyState } from "@/components/ds/status";
import { Tabs } from "@/components/ds/tabs";
import { useStoreText as useText } from "./copy";
import { RegionMark } from "./flags";
import type { CatalogueProduct } from "./types";

/*
 * Catalogue browsing: category tabs, type and region filter chips, sorting and the product grid, built only from the
 * locked kit. On narrow containers the chips move into the kit bottom sheet behind one "Filters" button. Filtering is
 * real (applyFilters) on the products it is given. Styles: src/styles/storefront.css (`.sfb`, `.sf-toolbar`).
 */

export type SortKey = "featured" | "low" | "high" | "name";
export type BrowseFilters = {
  category: string;
  kinds: string[];
  regions: string[];
  sort: SortKey;
};

const GLOBAL = /^(GLB|GLOBAL|WW)$/;

export function applyFilters(products: CatalogueProduct[], f: BrowseFilters) {
  const list = products.filter(
    (p) =>
      (f.category === "all" || p.category?.slug === f.category) &&
      (!f.kinds.length || f.kinds.includes(p.kind)) &&
      (!f.regions.length ||
        p.regions.some((r) =>
          f.regions.includes(GLOBAL.test(r.code) ? "GLB" : r.code),
        )),
  );
  const price = (p: CatalogueProduct) =>
    p.fromPrice ?? Number.POSITIVE_INFINITY;
  if (f.sort === "low") list.sort((a, b) => price(a) - price(b));
  if (f.sort === "high")
    list.sort((a, b) => (b.fromPrice ?? -1) - (a.fromPrice ?? -1));
  if (f.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

/**
 * Category tabs over a filterable, sortable product grid. The tabs are the kit pill tabs; filters are the kit's
 * `aria-pressed` chips; sorting is the kit select. On phones the chips move into the kit bottom sheet behind one
 * "Filters" button that shows how many are on. Active filters repeat as removable chips above the results.
 */
export function CatalogueBrowser({
  products,
  categories,
  renderCard,
  initial,
}: {
  products: CatalogueProduct[];
  categories: { slug: string; name: string }[];
  renderCard: (p: CatalogueProduct) => ReactNode;
  initial?: Partial<BrowseFilters>;
}) {
  const x = useText();
  const [f, setF] = useState<BrowseFilters>({
    category: "all",
    kinds: [],
    regions: [],
    sort: "featured",
    ...initial,
  });
  const set = (patch: Partial<BrowseFilters>) =>
    setF((o) => ({ ...o, ...patch }));
  const toggle = (key: "kinds" | "regions", v: string) =>
    set({
      [key]: f[key].includes(v)
        ? f[key].filter((k) => k !== v)
        : [...f[key], v],
    });
  const list = useMemo(() => applyFilters(products, f), [products, f]);

  const regionOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of products)
      for (const r of p.regions)
        seen.set(
          GLOBAL.test(r.code) ? "GLB" : r.code,
          GLOBAL.test(r.code) ? x.global : r.name,
        );
    return [...seen].map(([code, name]) => ({ code, name }));
  }, [products, x.global]);
  const kinds = [
    { v: "TOPUP", label: x.topup, icon: <Zap aria-hidden="true" /> },
    { v: "GIFT_CARD", label: x.gift, icon: <Gift aria-hidden="true" /> },
  ];
  const countFor = (patch: Partial<BrowseFilters>) =>
    applyFilters(products, { ...f, ...patch }).length;
  const active = [
    ...f.kinds.map((v) => ({
      key: "kinds" as const,
      v,
      label: kinds.find((k) => k.v === v)!.label,
    })),
    ...f.regions.map((v) => ({
      key: "regions" as const,
      v,
      label: regionOptions.find((r) => r.code === v)?.name ?? v,
    })),
  ];

  const chips = (
    <>
      <ChipGroup label={x.type} className="sf-filter-group">
        {kinds.map((k) => (
          <Chip
            key={k.v}
            icon={k.icon}
            check
            selected={f.kinds.includes(k.v)}
            onSelectedChange={() => toggle("kinds", k.v)}
            count={countFor({
              kinds: f.kinds.includes(k.v) ? f.kinds : [...f.kinds, k.v],
            })}
          >
            {k.label}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label={x.region} className="sf-filter-group">
        {regionOptions.map((r) => (
          <Chip
            key={r.code}
            icon={<RegionMark code={r.code} />}
            check
            selected={f.regions.includes(r.code)}
            onSelectedChange={() => toggle("regions", r.code)}
          >
            {r.name}
          </Chip>
        ))}
      </ChipGroup>
    </>
  );
  const sort = (
    <Select
      label={x.sort}
      placeholder={x.sorts.featured}
      value={f.sort}
      onValueChange={(v) => set({ sort: v as SortKey })}
      groups={[
        {
          options: (Object.keys(x.sorts) as SortKey[]).map((k) => ({
            value: k,
            label: x.sorts[k],
          })),
        },
      ]}
      className="sf-sort"
    />
  );

  return (
    <div className="sf-browse">
      <Tabs
        variant="pills"
        label={x.categories}
        moreLabels={x.more}
        defaultValue={f.category}
        items={[
          { value: "all", label: x.all, count: products.length },
          ...categories.map((c) => ({
            value: c.slug,
            label: c.name,
            count: products.filter((p) => p.category?.slug === c.slug).length,
          })),
        ].map((t) => ({
          ...t,
          content: null,
        }))}
        onValueChange={(v) => set({ category: v })}
      />
      <div className="sf-toolbar__wide">{chips}</div>
      <div className="sf-toolbar">
        <div className="sf-toolbar__narrow">
          <BottomSheet
            title={x.filters}
            closeLabel={x.close}
            trigger={
              <Button
                variant="outline"
                size="sm"
                icon={<SlidersHorizontal aria-hidden="true" />}
                trailing={
                  active.length ? (
                    <Count
                      value={active.length}
                      tone="royal"
                      label={x.activeFilters(active.length)}
                    />
                  ) : undefined
                }
              >
                {x.filters}
              </Button>
            }
            footer={(close) => (
              <Button variant="primary" block onClick={close}>
                {x.show(list.length)}
              </Button>
            )}
          >
            <div className="sf-sheet">{chips}</div>
          </BottomSheet>
        </div>
        <div className="sf-summary">
          <p className="sf-summary__count" role="status">
            {x.count(list.length)}
          </p>
          {active.length ? (
            <div className="sf-active">
              {active.map((a) => (
                <RemovableChip
                  key={a.key + a.v}
                  removeLabel={x.remove(a.label)}
                  onRemove={() => toggle(a.key, a.v)}
                >
                  {a.label}
                </RemovableChip>
              ))}
              <Button
                variant="text"
                size="sm"
                onClick={() => set({ kinds: [], regions: [] })}
              >
                {x.clear}
              </Button>
            </div>
          ) : null}
        </div>
        {sort}
      </div>
      {list.length ? (
        <div className="cc">
          <ul className="cc__grid">
            {list.map((p) => (
              <li key={p.id}>{renderCard(p)}</li>
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState
          size="compact"
          illustration="filters"
          title={x.emptyTitle}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => set({ kinds: [], regions: [] })}
            >
              {x.clear}
            </Button>
          }
        >
          {x.emptyText}
        </EmptyState>
      )}
    </div>
  );
}
