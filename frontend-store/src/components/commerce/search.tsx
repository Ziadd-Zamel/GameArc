"use client";

import {
  ArrowUpRight,
  Clock3,
  LayoutGrid,
  SearchX,
  SlidersHorizontal,
  TrendingUp,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button, IconButton } from "@/components/ds/button";
import { Count } from "@/components/ds/display";
import { EmptyState } from "@/components/ds/status";
import { Link } from "@/i18n/navigation";
import { useStoreText as useText } from "./copy";
import { Highlight, ProductRow } from "./product-row";
import type { CatalogueCategory, CatalogueProduct } from "./types";

/**
 * Search, around the kit SearchField (never redesigned): the results list (SearchResultList), the suggestion panel
 * and its items (a list of links grouped by kind) and a presentational filter/sort toolbar (FilterBar; the working
 * toolbar is part of CatalogueBrowser). Rows are ProductRow. Styles: storefront.css (rich) and commerce.css (dense,
 * suggestions).
 */

/** A text suggestion: query completion with the matched part marked. */
export function SuggestionItem({
  text,
  query,
  href,
}: {
  text: string;
  query?: string;
  href: string;
}) {
  return (
    <li>
      <Link href={href} className="cm-sug">
        <span className="cm-sug__text" dir="auto">
          <Highlight text={text} query={query} />
        </span>
        <ArrowUpRight className="ds-dir cm-sug__go" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function CategoryResult({ category }: { category: CatalogueCategory }) {
  return (
    <li>
      <Link href={category.href} className="cm-sug" data-kind="category">
        <LayoutGrid aria-hidden="true" className="cm-sug__icon" />
        <span className="cm-sug__text" dir="auto">
          {category.name}
        </span>
        {category.productCount ? (
          <span className="cm-sug__meta">{category.productCount}</span>
        ) : null}
      </Link>
    </li>
  );
}

/** Recent search with its own remove button beside (not inside) the link. */
export function RecentSearch({
  text,
  href,
  removeLabel,
}: {
  text: string;
  href: string;
  removeLabel: string;
}) {
  return (
    <li className="cm-recentq">
      <Link href={href} className="cm-sug">
        <Clock3 aria-hidden="true" className="cm-sug__icon" />
        <span className="cm-sug__text" dir="auto">
          {text}
        </span>
      </Link>
      <IconButton label={`${removeLabel}: ${text}`} size="sm" variant="ghost">
        <X aria-hidden="true" />
      </IconButton>
    </li>
  );
}

export function PopularSearch({ text, href }: { text: string; href: string }) {
  return (
    <li>
      <Link href={href} className="cm-popq">
        <TrendingUp aria-hidden="true" />
        <span dir="auto">{text}</span>
      </Link>
    </li>
  );
}

/** The panel under the search field: groups of suggestions, products and categories. */
export function SuggestionPanel({
  query,
  groups,
}: {
  query?: string;
  groups: {
    title: string;
    kind: "text" | "product" | "category" | "recent" | "popular";
    items: ReactNode;
  }[];
}) {
  return (
    <div className="cm-sugpanel" data-query={query ? "" : undefined}>
      {groups.map((g) => (
        <section
          key={g.title}
          className="cm-sugpanel__group"
          aria-label={g.title}
        >
          <p className="cm-sugpanel__title" aria-hidden="true">
            {g.title}
          </p>
          <ul className="cm-sugpanel__list" data-kind={g.kind}>
            {g.items}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * Results for a query.
 * - "rich" (default, approved): the count as a live status line, then ProductRow "search" rows.
 * - "dense": a summary line, then ProductRow "dense" rows (suggestion panels, small spaces).
 * Both: `loading` shows rows with the final rows' footprint; no products shows the kit empty state with what to try.
 */
export function SearchResultList({
  products,
  query,
  loading,
  variant = "rich",
  summary,
  loadingLabel,
  rows,
}: {
  products: CatalogueProduct[];
  query: string;
  loading?: boolean;
  variant?: "rich" | "dense";
  /** Overrides the "n results for …" line. */
  summary?: ReactNode;
  /** dense: the loading status's accessible name. */
  loadingLabel?: string;
  /** How many loading rows (rich 3, dense 4). */
  rows?: number;
}) {
  const x = useText();
  if (loading && variant === "dense")
    return (
      <div className="cm-results" role="status" aria-label={loadingLabel}>
        <ul className="cm-results__list" aria-hidden="true">
          {Array.from({ length: rows ?? 4 }, (_, i) => (
            <li key={i} className="cm-srow cm-srow--skeleton">
              <span className="cm-skel cm-skel--thumb" />
              <span className="cm-srow__text">
                <span
                  className="cm-skel cm-skel--line"
                  style={{ width: `${70 - i * 8}%` }}
                />
                <span
                  className="cm-skel cm-skel--line"
                  style={{ width: "30%" }}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  if (loading)
    return (
      <ul className="sf-srlist" role="status" aria-label={loadingLabel ?? "…"}>
        {Array.from({ length: rows ?? 3 }, (_, i) => (
          <li key={i} className="sf-sr" data-skeleton="" aria-hidden="true">
            <span className="sf-sr__link">
              <span className="sf-sr__thumb ds-skel" data-ratio="3/4" />
              <span className="sf-sr__text">
                <span
                  className="ds-skel"
                  style={{ width: `${66 - i * 10}%`, height: 14 }}
                />
                <span
                  className="ds-skel"
                  style={{ width: "40%", height: 10 }}
                />
              </span>
              <span className="sf-sr__end">
                <span className="ds-skel" style={{ width: 64, height: 14 }} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    );
  if (!products.length)
    return (
      <EmptyState
        size="compact"
        icon={<SearchX />}
        title={x.noResults(query)}
        announce
      >
        {x.noResultsText}
      </EmptyState>
    );
  const line = summary ?? (query ? x.results(products.length, query) : null);
  if (variant === "dense")
    return (
      <section
        className="cm-results"
        aria-label={typeof line === "string" ? line : undefined}
      >
        <p className="cm-results__summary" role="status">
          {line}
        </p>
        <ul className="cm-results__list">
          {products.map((p) => (
            <ProductRow key={p.id} product={p} query={query} variant="dense" />
          ))}
        </ul>
      </section>
    );
  return (
    <div className="sf-results">
      {line ? (
        <p className="sf-results__count" role="status">
          {line}
        </p>
      ) : null}
      <ul className="sf-srlist">
        {products.map((p) => (
          <ProductRow key={p.id} product={p} query={query} />
        ))}
      </ul>
    </div>
  );
}

/** Sort and filter triggers for a results toolbar; the count shows active filters. */
export function FilterBar({
  filterLabel,
  sortLabel,
  active,
  summary,
  countLabel,
}: {
  filterLabel: string;
  sortLabel: string;
  active: number;
  summary: ReactNode;
  countLabel: (n: number) => string;
}) {
  return (
    <div className="cm-filterbar">
      <p className="cm-filterbar__summary">{summary}</p>
      <div className="cm-filterbar__actions">
        <Button
          variant="outline"
          size="sm"
          icon={<SlidersHorizontal aria-hidden="true" />}
          trailing={
            active ? (
              <Count value={active} tone="royal" label={countLabel(active)} />
            ) : undefined
          }
        >
          {filterLabel}
        </Button>
        <Button variant="outline" size="sm">
          {sortLabel}
        </Button>
      </div>
    </div>
  );
}
