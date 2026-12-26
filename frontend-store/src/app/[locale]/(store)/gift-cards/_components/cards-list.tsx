"use client";

import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { debounce, parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import { ALL_PRODUCTS_LIMIT } from "@/components/features/catalogue/all-products";
import CataloguePagination from "@/components/features/catalogue/catalogue-pagination";
import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { ProductCard, ProductCardSkeleton } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useShopProducts } from "@/hooks/use-catalog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Locale } from "@/i18n/routing";
import { errorMessage } from "@/lib/errors";

const PAUSE = 300;
const GRID =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5 lg:gap-x-5 lg:gap-y-8";
const ADDRESS = { q: parseAsString.withDefault(""), page: parseAsInteger.withDefault(1) };

type Props = {
  /** What the server read from the address, and the list it found */
  initial: { q: string; page: number; data: StoreProductsPage };
};

/*
 * Every gift card, 15 a page, with a search that finds gift cards only. The search and the page live in the address
 * (?q= ?page=) and only the cards change as the customer types; the last ones stay until the next arrive.
 */
function List({ initial }: Props) {
  // Translation
  const t = useTranslations("Store.giftCardsPage");
  const ts = useTranslations("Store");
  const locale = useLocale();

  // State
  const [{ q, page: asked }, setAddress] = useQueryStates(ADDRESS);
  const input = React.useRef<HTMLInputElement>(null);

  // Clearing is at once; typing waits for a pause
  const words = q.trim().slice(0, 80);
  const paused = useDebouncedValue(words, PAUSE);
  const term = words ? paused : "";
  const page = Math.max(1, asked);

  // Queries
  const same = term === initial.q && page === initial.page;
  const list = useShopProducts(
    { kind: "GIFT_CARD", page, limit: ALL_PRODUCTS_LIMIT, ...(term ? { q: term } : {}) },
    same ? initial.data : undefined,
  );

  // Variables
  const products = list.data?.data ?? [];
  const total = list.data?.meta.total ?? 0;

  // Functions
  const type = (value: string) =>
    void setAddress(
      { q: value || null, page: null },
      value ? { limitUrlUpdates: debounce(PAUSE) } : undefined,
    );
  const clear = () => {
    type("");
    input.current?.focus();
  };

  return (
    <section
      id="all"
      aria-labelledby="all-title"
      className="container-page flex w-full scroll-mt-20 flex-col gap-5 py-8 lg:scroll-mt-32 lg:gap-6 lg:py-12"
    >
      <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-baseline justify-between gap-3 md:justify-start">
          <h2 id="all-title" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
            {t("all")}
          </h2>
          <p role="status" className="text-[14px] font-semibold text-fg-muted">
            {total ? ts("products", { n: total }) : null}
          </p>
        </div>
        <form
          role="search"
          method="get"
          className="w-full rounded-full ring-1 ring-line-control md:max-w-sm lg:max-w-md"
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
              name="q"
              value={q}
              onChange={(e) => type(e.target.value)}
              maxLength={80}
              autoComplete="off"
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchLabel")}
              enterKeyHint="search"
            />
            {q ? (
              <InputGroupAddon align="inline-end">
                <InputGroupButton aria-label={ts("shop.clearSearch")} onClick={clear}>
                  <XIcon aria-hidden />
                </InputGroupButton>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
        </form>
      </div>

      {list.isError ? (
        <CatalogueState
          illustration="connection"
          title={ts("shop.errorTitle")}
          description={errorMessage(list.error, locale as Locale)}
        />
      ) : !list.data ? (
        <div aria-busy className={GRID}>
          {Array.from({ length: 10 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length ? (
        <>
          <ul aria-labelledby="all-title" className={GRID}>
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard
                  product={toCatalogueProduct(p, locale)}
                  sizes="(min-width: 1024px) 220px, (min-width: 640px) 31vw, 46vw"
                />
              </li>
            ))}
          </ul>
          <CataloguePagination
            path="/gift-cards"
            hash="all"
            page={list.data.meta.page}
            totalPages={list.data.meta.totalPages}
            kind={null}
            q={term || null}
          />
        </>
      ) : (
        <CatalogueState
          illustration={term ? "search" : "products"}
          title={term ? ts("shop.noResultsTitle", { q: term }) : ts("shop.emptyTitle")}
          description={term ? ts("shop.noResultsText") : ts("shop.emptyText")}
          action={
            term ? (
              <Button variant="outline" onClick={clear}>
                {t("showAll")}
              </Button>
            ) : null
          }
        />
      )}
    </section>
  );
}

export default function CardsList(props: Props) {
  return (
    <NuqsAdapter>
      <List {...props} />
    </NuqsAdapter>
  );
}
