"use client";

import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useShopProducts } from "@/hooks/use-catalog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

/*
 * Every product of one kind (all in the page's HTML), with a search of just them beside the title. The search asks the
 * API, which knows both languages and forgives typing mistakes.
 */
export default function AllProducts({
  kind,
  products,
  title,
  searchLabel,
}: {
  kind: ProductKind;
  products: StoreProductCard[];
  title: string;
  searchLabel: string;
}) {
  // Translation
  const t = useTranslations("Store");
  const locale = useLocale();

  // State
  const [q, setQ] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  const words = q.trim();
  const paused = useDebouncedValue(words, 250);
  const term = words ? paused : "";

  // Queries
  const found = useShopProducts(
    { kind, limit: 48, ...(term ? { q: term } : {}) },
    term
      ? undefined
      : ({
          data: products,
          meta: { page: 1, limit: 48, total: products.length, totalPages: 1 },
        } as StoreProductsPage),
  );

  // Variables
  const shown = term ? (found.data?.data ?? []) : products;
  const nothing = !shown.length && !(term && found.isFetching);

  const clear = () => {
    setQ("");
    input.current?.focus();
  };

  return (
    <section
      aria-labelledby="all"
      className="container-page flex w-full flex-col gap-5 py-8 lg:gap-6 lg:py-12"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="all" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
            {title}
          </h2>
          <p role="status" className="text-[14px] font-semibold text-fg-muted">
            {nothing ? null : t("products", { n: shown.length })}
          </p>
        </div>
        <form
          role="search"
          className="rounded-full shadow-[0_0_0_1px_var(--border-subtle)] sm:w-[320px]"
          onSubmit={(e) => {
            e.preventDefault();
            input.current?.blur();
          }}
        >
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              maxLength={80}
              autoComplete="off"
              enterKeyHint="search"
              placeholder={searchLabel}
              aria-label={searchLabel}
            />
            {q ? (
              <InputGroupAddon align="inline-end">
                <InputGroupButton aria-label={t("search.clear")} onClick={clear}>
                  <XIcon aria-hidden />
                </InputGroupButton>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
        </form>
      </div>
      {nothing ? (
        <CatalogueState
          illustration={term ? "search" : "products"}
          title={term ? t("shop.noResultsTitle", { q: term }) : t("shop.emptyTitle")}
          description={term ? t("shop.noResultsText") : t("shop.emptyText")}
          action={
            term ? (
              <Button variant="outline" onClick={clear}>
                {t("showAll")}
              </Button>
            ) : null
          }
        />
      ) : (
        <ul
          aria-labelledby="all"
          className={cn(
            "grid grid-cols-2 gap-x-3 gap-y-6 transition-opacity sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-8 xl:grid-cols-5",
            term && found.isPlaceholderData && "opacity-60",
          )}
        >
          {shown.map((p) => (
            <li key={p.id}>
              <ProductCard
                product={toCatalogueProduct(p, locale)}
                sizes="(min-width: 1280px) 220px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 46vw"
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
