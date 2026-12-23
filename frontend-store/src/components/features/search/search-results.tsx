"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";
import { Illustration } from "@/components/ui/illustration";
import { ProductCard, ProductCardSkeleton } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { useProductSearch, useSuggested } from "@/hooks/use-catalog";
import { Link } from "@/i18n/navigation";
import { errorMessage } from "@/lib/errors";

/*
 * Search results shown as the store's own ProductCards, so search looks like the rest of the catalogue.
 *  - under two letters: the shop's first products to pick from (a short start message until they load);
 *  - loading: one row of card skeletons (so the panel never scrolls while it waits);
 *  - results: a heading with the words and the count, the cards, and "See all results" only when there are more;
 *  - nothing found: a message, a way to ask us, and the same products; an error: a message (never the API's own words).
 * `columns` sets the grid: "row" (desktop panel: up to 4 across) or "grid" (phone sheet: 2 across, 3 on wider).
 */
const MIN = 2;

function SearchMessage({
  title,
  hint,
  problem,
  action,
}: {
  title: string;
  hint: string;
  problem?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div
      role={problem ? "alert" : "status"}
      className="flex flex-col items-center gap-2 px-6 py-8 text-center"
    >
      <Illustration name={problem ? "connection" : "search"} size={112} />
      <p className="text-[16px] font-bold text-fg-strong">{title}</p>
      <p className="max-w-[280px] text-[13px] leading-6 text-fg-muted">{hint}</p>
      {action}
    </div>
  );
}

function SearchResults({
  q,
  onPick,
  limit = 8,
  layout = "grid",
}: {
  q: string;
  onPick?: () => void;
  limit?: number;
  layout?: "row" | "grid";
}) {
  const t = useTranslations("Store.search");
  const locale = useLocale();
  const term = q.trim();
  const search = useProductSearch(term, { limit, minLength: MIN });
  const grid = cn(
    "grid gap-x-3 gap-y-5",
    layout === "row" ? "grid-cols-4" : "grid-cols-2 min-[520px]:grid-cols-3",
  );
  const sizes = layout === "row" ? "130px" : "(min-width: 520px) 30vw, 45vw";

  const nothing = term.length >= MIN && search.data?.data.length === 0;
  const suggested = useSuggested(term.length < MIN || nothing).data ?? [];
  const cards = (list: StoreProductCard[]) => (
    <ul className={grid} onClickCapture={(e) => (e.target as HTMLElement).closest("a") && onPick?.()}>
      {list.map((p) => (
        <li key={p.id} className="min-w-0">
          <ProductCard product={toCatalogueProduct(p, locale)} sizes={sizes} />
        </li>
      ))}
    </ul>
  );
  const suggestions = suggested.length ? (
    <div className="flex flex-col gap-4 p-4">
      <p className="text-[14px] font-bold text-fg-strong">{t("suggested")}</p>
      {cards(layout === "row" ? suggested.slice(0, 4) : suggested)}
    </div>
  ) : null;

  if (term.length < MIN)
    return suggestions ?? <SearchMessage title={t("startTitle")} hint={t("startHint")} />;
  if (search.isError)
    return (
      <SearchMessage
        problem
        title={t("emptyTitle")}
        hint={errorMessage(search.error, locale === "ar" ? "ar" : "en")}
      />
    );

  if (!search.data)
    return (
      <div aria-busy className="flex flex-col gap-4 p-4">
        <span className="h-4 w-40 animate-pulse rounded-[6px] bg-skeleton" />
        <div className={grid}>
          {Array.from({ length: layout === "row" ? 4 : 2 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );

  const items = search.data.data;
  if (!items.length)
    return (
      <>
        <SearchMessage
          title={t("emptyTitle")}
          hint={t("emptyText")}
          action={
            <Link
              href="/contact"
              onClick={onPick}
              className={buttonVariants({ variant: "secondary", size: "sm", className: "mt-1" })}
            >
              {t("ask")}
            </Link>
          }
        />
        {suggestions}
      </>
    );
  const total = search.data.meta.total;
  const shown = layout === "row" ? items.slice(0, 4) : items;

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p role="status" className="min-w-0 truncate text-[14px] font-bold text-fg-strong">
          {t("resultsFor")} «<bdi>{term}</bdi>»{" "}
          <span className="font-semibold text-fg-muted">
            (<bdi>{total}</bdi>)
          </span>
        </p>
        {total > shown.length ? (
          <Link
            href={{ pathname: "/products", query: { q: term } }}
            onClick={onPick}
            className="flex-none rounded-[6px] text-[13px] font-bold text-fg-link no-underline outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {t("seeAll")}
          </Link>
        ) : null}
      </div>
      {cards(shown)}
    </div>
  );
}

export { SearchResults };
