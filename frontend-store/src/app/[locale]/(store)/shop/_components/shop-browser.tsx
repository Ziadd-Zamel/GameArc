"use client";

import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { debounce, parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { cn } from "cn";

import CataloguePagination from "@/components/features/catalogue/catalogue-pagination";
import CatalogueState from "@/components/features/catalogue/catalogue-state";
import KindFilter from "@/components/features/catalogue/kind-filter";
import { ProductCard, ProductCardSkeleton } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { Button, buttonVariants } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useShopProducts, useSuggested } from "@/hooks/use-catalog";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { errorMessage } from "@/lib/errors";

/*
 * The store page's search, type chips, products and page links. All of them live in the address (?q= ?kind= ?page=,
 * nuqs) and only the products change: no page load. The server sends the first list, so the page is complete before
 * any script; the last products stay on screen until the next ones arrive.
 */
const PAUSE = 300;
const GRID =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-8 xl:grid-cols-5";

const ADDRESS = {
  q: parseAsString.withDefault(""),
  kind: parseAsStringLiteral(["TOPUP", "GIFT_CARD", "STEAM_GAME"] as const),
  page: parseAsInteger.withDefault(1),
};

type Props = {
  /** Steam games are on sale */
  steam: boolean;
  /** What the server read from the address, and the list it found (null when the API could not be reached) */
  initial: { q: string; kind: ProductKind | null; page: number; data: StoreProductsPage | null };
  limit: number;
};

function Browser({ initial, limit, steam }: Props) {
  // Translation
  const t = useTranslations("Store.shop");
  const tc = useTranslations("Store.category");
  const ts = useTranslations("Store");
  const locale = useLocale();

  // State
  const [{ q, kind, page: asked }, setAddress] = useQueryStates(ADDRESS);
  const input = React.useRef<HTMLInputElement>(null);

  // Clearing is at once; typing waits for a pause
  const words = q.trim().slice(0, 80);
  const paused = useDebouncedValue(words, PAUSE);
  const term = words ? paused : "";
  const page = Math.max(1, asked);

  // Queries
  const same = term === initial.q && kind === initial.kind && page === initial.page;
  const list = useShopProducts(
    { page, limit, ...(kind ? { kind } : {}), ...(term ? { q: term } : {}) },
    same ? (initial.data ?? undefined) : undefined,
  );

  // Variables
  const products = list.data?.data ?? [];
  const total = list.data?.meta.total ?? 0;
  const filtered = Boolean(kind || term);
  const nothing = Boolean(list.data) && !list.isPlaceholderData && !products.length;
  const others = useSuggested(nothing && filtered).data ?? [];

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
    <>
      {/* Search and type: one row from md */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <form
          role="search"
          method="get"
          className="w-full md:max-w-[17rem] md:shrink lg:max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            input.current?.blur();
          }}
        >
          {kind ? <input type="hidden" name="kind" value={kind} /> : null}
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
                <InputGroupButton aria-label={t("clearSearch")} onClick={clear}>
                  <XIcon aria-hidden />
                </InputGroupButton>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
        </form>
        <KindFilter
          current={kind}
          steam={steam}
          onChoose={(next) => void setAddress({ kind: next, page: null })}
        />
      </div>

      <p role="status" className={cn("text-[14px] text-fg-muted", !(term && total) && "sr-only")}>
        {term && total ? t("resultsFor", { n: total, q: term }) : null}
      </p>

      {list.isError ? (
        <CatalogueState
          illustration="connection"
          title={t("errorTitle")}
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
          <h2 className="sr-only">{t("listLabel")}</h2>
          <ul aria-label={t("listLabel")} className={GRID}>
            {products.map((p, i) => (
              <li key={p.id}>
                <ProductCard
                  product={toCatalogueProduct(p, locale)}
                  sizes="(min-width: 1280px) 220px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 46vw"
                  priority={same && i < 4 && (i < 2 ? "high" : true)}
                />
              </li>
            ))}
          </ul>
          <CataloguePagination
            path="/shop"
            page={list.data.meta.page}
            totalPages={list.data.meta.totalPages}
            kind={kind}
            q={term || null}
            onPage={(n) => void setAddress({ page: n }, { history: "push", scroll: true })}
          />
        </>
      ) : (
        <CatalogueState
          illustration={filtered ? "search" : "products"}
          title={
            term ? t("noResultsTitle", { q: term }) : filtered ? tc("emptyFilteredTitle") : t("emptyTitle")
          }
          description={term ? t("noResultsText") : filtered ? tc("emptyFilteredText") : t("emptyText")}
          action={
            filtered ? (
              <div className="flex flex-wrap justify-center gap-2.5">
                <Button variant="outline" onClick={() => void setAddress(null)}>
                  {tc("showAll")}
                </Button>
                {term ? (
                  <Link href="/contact" className={buttonVariants({ variant: "ghost" })}>
                    {ts("search.ask")}
                  </Link>
                ) : null}
              </div>
            ) : null
          }
        />
      )}

      {/* Nothing found: the shop's first products, so the page is not a dead end */}
      {nothing && others.length ? (
        <section aria-labelledby="shop-others" className="flex flex-col gap-4">
          <h2 id="shop-others" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
            {ts("search.suggested")}
          </h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-6">
            {others.map((p) => (
              <li key={p.id}>
                <ProductCard
                  product={toCatalogueProduct(p, locale)}
                  sizes="(min-width: 1024px) 190px, (min-width: 640px) 31vw, 46vw"
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

export default function ShopBrowser(props: Props) {
  return (
    <NuqsAdapter>
      <Browser {...props} />
    </NuqsAdapter>
  );
}
