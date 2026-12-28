"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { debounce, parseAsArrayOf, parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { cn } from "cn";

import CataloguePagination from "@/components/features/catalogue/catalogue-pagination";
import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useShopProducts } from "@/hooks/use-catalog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Locale } from "@/i18n/routing";
import { errorMessage } from "@/lib/errors";
import { afterLoad } from "@/lib/utils/after-load";
import GamesFilterFields from "./games-filter-fields";
import { MAX_TAGS, gamesQuery, type GamesFilters } from "./games-query";

const loadDrawer = () => import("./games-filter-drawer");
const GamesFilterDrawer = dynamic(loadDrawer, { ssr: false });

const PAUSE = 300;
const ADDRESS = {
  q: parseAsString.withDefault(""),
  tags: parseAsArrayOf(parseAsString).withDefault([]),
  from: parseAsInteger,
  to: parseAsInteger,
  page: parseAsInteger.withDefault(1),
};

type Props = {
  tags: StoreGames["tags"];
  /** What the server read from the address, and the list it found */
  initial: GamesFilters & { page: number; data: StoreProductsPage };
};

/*
 * Every game, a page at a time, by name, by what it is (a game must have every tag chosen) and by price. All of it
 * lives in the address, and only the cards change; the last ones stay until the next arrive.
 * Computers: the filters are a side bar that stays on screen while the games scroll past. Phones: the search, and a
 * button that opens the same filters in a drawer.
 */
function List({ tags, initial }: Props) {
  // Translation
  const t = useTranslations("Store.giftGamesPage");
  const ts = useTranslations("Store");
  const locale = useLocale();

  // State
  const [{ q, tags: chosen, from, to, page: asked }, setAddress] = useQueryStates(ADDRESS);
  const input = React.useRef<HTMLInputElement>(null);
  const filtersButton = React.useRef<HTMLButtonElement>(null);
  // Null until the drawer is first opened; its code comes once the page has loaded
  const [drawer, setDrawer] = React.useState<boolean | null>(null);
  React.useEffect(() => afterLoad(() => void loadDrawer().catch(() => {})), []);

  // Clearing is at once; typing waits for a pause
  const words = q.trim().slice(0, 80);
  const paused = useDebouncedValue(words, PAUSE);
  const pausedFrom = useDebouncedValue(from, PAUSE);
  const pausedTo = useDebouncedValue(to, PAUSE);
  const filters: GamesFilters = {
    q: words ? paused : "",
    tags: chosen.slice(0, MAX_TAGS),
    from: from === null ? null : pausedFrom,
    to: to === null ? null : pausedTo,
  };
  const page = Math.max(1, asked);

  // Queries
  const query = gamesQuery(filters, page);
  const same = JSON.stringify(query) === JSON.stringify(gamesQuery(initial, initial.page));
  const list = useShopProducts(query, same ? initial.data : undefined);

  // Variables
  const games = list.data?.data ?? [];
  const total = list.data?.meta.total ?? 0;
  const picked = chosen.length + (from !== null || to !== null ? 1 : 0);
  const filtered = !!q || picked > 0;

  // Functions
  const typed = { limitUrlUpdates: debounce(PAUSE) };
  const type = (value: string) =>
    void setAddress({ q: value || null, page: null }, value ? typed : undefined);
  const clear = () => void setAddress({ q: null, tags: null, from: null, to: null, page: null });

  const fields = (
    <GamesFilterFields
      tags={tags}
      chosen={chosen}
      from={from}
      to={to}
      onTag={(key, on) =>
        void setAddress({
          tags: on ? [...chosen, key].slice(-MAX_TAGS) : chosen.filter((k) => k !== key),
          page: null,
        })
      }
      onPrice={(price) => void setAddress({ ...price, page: null }, typed)}
    />
  );

  return (
    <section
      id="all"
      aria-labelledby="all-title"
      className="w-full scroll-mt-20 border-t border-line-subtle bg-surface [--card-ring:var(--bg-surface)]"
    >
      <div className="container-page flex flex-col gap-4 py-8 lg:gap-6 lg:py-12">
        <div className="flex items-baseline justify-between gap-3 lg:justify-start">
          <h2 id="all-title" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
            {t("list.title")}
          </h2>
          <p role="status" className="text-[14px] font-semibold text-fg-muted">
            {total ? t("games", { n: total }) : null}
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-7">
          <div className="flex gap-2.5 lg:sticky lg:top-[82px] lg:max-h-[calc(100dvh-98px)] lg:flex-col lg:gap-3 lg:rounded-[20px] lg:bg-field-panel lg:p-4 lg:pb-0">
            <form
              role="search"
              method="get"
              className="min-w-0 flex-1 rounded-full max-lg:shadow-[0_0_0_1px_var(--border-subtle),0_8px_20px_-10px_rgb(11_31_61/0.28)] lg:flex-none dark:max-lg:shadow-none dark:max-lg:ring-1 dark:max-lg:ring-line-control"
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
                  placeholder={t("list.search")}
                  aria-label={t("list.searchLabel")}
                  enterKeyHint="search"
                />
                {q ? (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      aria-label={ts("shop.clearSearch")}
                      onClick={() => {
                        type("");
                        input.current?.focus();
                      }}
                    >
                      <XIcon aria-hidden />
                    </InputGroupButton>
                  </InputGroupAddon>
                ) : null}
              </InputGroup>
            </form>

            <Button
              ref={filtersButton}
              variant="outline"
              className="flex-none max-[379px]:px-3.5 lg:hidden"
              aria-label={picked ? t("list.filtersOn", { n: picked }) : undefined}
              aria-haspopup="dialog"
              aria-expanded={Boolean(drawer)}
              onClick={() => setDrawer(true)}
            >
              <SlidersHorizontalIcon aria-hidden />
              {t("list.filters")}
              {picked ? (
                <span className="grid size-5 place-items-center rounded-full bg-lime text-[12px] leading-none font-extrabold text-navy">
                  {picked}
                </span>
              ) : null}
            </Button>
            {drawer === null ? null : (
              <GamesFilterDrawer
                open={drawer}
                onOpenChange={setDrawer}
                button={filtersButton}
                total={total}
                onClear={filtered ? clear : undefined}
              >
                {fields}
              </GamesFilterDrawer>
            )}

            {/* Only this part moves on a short screen: the search stays above it and "clear" below, its end fades out */}
            <div className="-mx-2 hidden min-h-0 flex-col gap-5 overflow-y-auto overscroll-contain px-2 pt-2 pb-4 [mask-image:linear-gradient(to_bottom,#000_calc(100%-16px),transparent)] [scrollbar-width:none] lg:flex [&::-webkit-scrollbar]:hidden">
              {fields}
            </div>
            {filtered ? (
              <Button
                variant="outline"
                size="sm"
                className="-mt-2 mb-4 w-full flex-none max-lg:hidden"
                onClick={clear}
              >
                <XIcon aria-hidden />
                {t("list.clear")}
              </Button>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            {filtered ? (
              <Button variant="outline" size="sm" className="self-start lg:hidden" onClick={clear}>
                <XIcon aria-hidden />
                {t("list.clear")}
              </Button>
            ) : null}
            {list.isError ? (
              <CatalogueState
                illustration="connection"
                title={ts("shop.errorTitle")}
                description={errorMessage(list.error, locale as Locale)}
              />
            ) : games.length && list.data ? (
              <>
                <ul
                  aria-labelledby="all-title"
                  className={cn(
                    "grid grid-cols-2 gap-x-3 gap-y-6 transition-opacity sm:grid-cols-3 sm:gap-x-4 lg:gap-x-5 lg:gap-y-7 xl:grid-cols-4",
                    list.isPlaceholderData && "opacity-60",
                  )}
                >
                  {games.map((p) => (
                    <li key={p.id} className="max-sm:nth-[n+5]:after-load">
                      <ProductCard
                        product={toCatalogueProduct(p, locale)}
                        sizes="(min-width: 1024px) 215px, (min-width: 640px) 31vw, 46vw"
                      />
                    </li>
                  ))}
                </ul>
                <CataloguePagination
                  path="/gift-games"
                  hash="all"
                  page={list.data.meta.page}
                  totalPages={list.data.meta.totalPages}
                  kind={null}
                  q={filters.q || null}
                  extra={{
                    ...(filters.tags.length ? { tags: filters.tags.join() } : {}),
                    ...(filters.from !== null ? { from: String(filters.from) } : {}),
                    ...(filters.to !== null ? { to: String(filters.to) } : {}),
                  }}
                />
              </>
            ) : list.data ? (
              <CatalogueState
                illustration={filtered ? "search" : "products"}
                title={filtered ? t("list.noneTitle") : ts("shop.emptyTitle")}
                description={filtered ? t("list.noneText") : ts("shop.emptyText")}
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function GamesList(props: Props) {
  return (
    <NuqsAdapter>
      <List {...props} />
    </NuqsAdapter>
  );
}
