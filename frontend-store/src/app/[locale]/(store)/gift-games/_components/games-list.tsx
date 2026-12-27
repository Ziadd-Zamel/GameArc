"use client";

import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  debounce,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { cn } from "cn";

import CataloguePagination from "@/components/features/catalogue/catalogue-pagination";
import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { GameCard } from "@/components/features/catalogue/game-card";
import { Button } from "@/components/ui/button";
import { Chip, ChipGroup } from "@/components/ui/chip";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useShopProducts } from "@/hooks/use-catalog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Locale } from "@/i18n/routing";
import { errorMessage } from "@/lib/errors";
import { BUDGETS, BUDGET_KEYS, GAMES_LIMIT, MAX_TAGS, type Budget } from "./budgets";

const PAUSE = 300;
/** Tags shown on computers before "More types"; phones swipe through all of them */
const FIRST_TAGS = 14;
const ADDRESS = {
  q: parseAsString.withDefault(""),
  tags: parseAsArrayOf(parseAsString).withDefault([]),
  budget: parseAsStringLiteral(BUDGET_KEYS),
  page: parseAsInteger.withDefault(1),
};

type Props = {
  tags: StoreGames["tags"];
  /** What the server read from the address, and the list it found */
  initial: { q: string; tags: string[]; budget: Budget | null; page: number; data: StoreProductsPage };
};

/*
 * Every game, 15 a page, by name, by what it is (a game must have every tag chosen) and by price. All of it lives in
 * the address, and only the cards change; the last ones stay until the next arrive.
 */
function List({ tags, initial }: Props) {
  // Translation
  const t = useTranslations("Store.giftGamesPage");
  const ts = useTranslations("Store");
  const locale = useLocale();

  // State
  const [{ q, tags: chosen, budget, page: asked }, setAddress] = useQueryStates(ADDRESS);
  const [open, setOpen] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);

  // Clearing is at once; typing waits for a pause
  const words = q.trim().slice(0, 80);
  const paused = useDebouncedValue(words, PAUSE);
  const term = words ? paused : "";
  const page = Math.max(1, asked);
  const keys = chosen.slice(0, MAX_TAGS).join();

  // Queries
  const same =
    term === initial.q && keys === initial.tags.join() && budget === initial.budget && page === initial.page;
  const list = useShopProducts(
    {
      kind: "STEAM_GAME",
      page,
      limit: GAMES_LIMIT,
      ...(term ? { q: term } : {}),
      ...(keys ? { tags: keys } : {}),
      ...(budget ? BUDGETS[budget] : {}),
    },
    same ? initial.data : undefined,
  );

  // Variables
  const games = list.data?.data ?? [];
  const total = list.data?.meta.total ?? 0;
  const filtered = !!(q || keys || budget);

  // Functions
  const type = (value: string) =>
    void setAddress(
      { q: value || null, page: null },
      value ? { limitUrlUpdates: debounce(PAUSE) } : undefined,
    );
  const pick = (key: string, on: boolean) =>
    void setAddress({
      tags: on ? [...chosen, key].slice(-MAX_TAGS) : chosen.filter((k) => k !== key),
      page: null,
    });
  const clear = () => void setAddress({ q: null, tags: null, budget: null, page: null });

  return (
    <section
      id="all"
      aria-labelledby="all-title"
      className="w-full scroll-mt-20 border-t border-line-subtle bg-surface lg:scroll-mt-32"
    >
      <div className="container-page flex flex-col gap-4 py-8 lg:gap-5 lg:py-12">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-baseline justify-between gap-3 lg:justify-start">
            <h2 id="all-title" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
              {t("list.title")}
            </h2>
            <p role="status" className="text-[14px] font-semibold text-fg-muted">
              {total ? t("games", { n: total }) : null}
            </p>
          </div>
          <div className="flex gap-2.5 lg:w-[600px]">
            <form
              role="search"
              method="get"
              className="min-w-0 flex-1 rounded-full ring-1 ring-line-control"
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
            <div className="w-[136px] flex-none rounded-full ring-1 ring-line-control lg:w-[190px]">
              <Select
                value={budget ?? "all"}
                onValueChange={(value) =>
                  void setAddress({ budget: value === "all" ? null : (value as Budget), page: null })
                }
              >
                <SelectTrigger aria-label={t("list.price")} className="max-lg:px-4 max-lg:text-[14px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {(["all", ...BUDGET_KEYS] as const).map((b) => (
                    <SelectItem key={b} value={b}>
                      {t(`budget.${b}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {tags.length ? (
          <ChipGroup
            label={t("list.tags")}
            scroll
            className="max-lg:-mx-gutter max-lg:px-gutter lg:flex-wrap lg:overflow-visible"
          >
            {tags.map(({ key, label }, i) => (
              <Chip
                key={key}
                check
                pressed={chosen.includes(key)}
                onPressedChange={(on) => pick(key, on)}
                className={cn(i >= FIRST_TAGS && !open && !chosen.includes(key) && "lg:hidden")}
              >
                {label}
              </Chip>
            ))}
            {tags.length > FIRST_TAGS ? (
              <Button
                variant="link"
                size="sm"
                aria-expanded={open}
                className="max-lg:hidden"
                onClick={() => setOpen(!open)}
              >
                {t(open ? "list.less" : "list.more")}
              </Button>
            ) : null}
          </ChipGroup>
        ) : null}

        {filtered ? (
          <Button variant="outline" size="sm" className="self-start" onClick={clear}>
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
                "grid grid-cols-2 gap-3 pt-1 transition-opacity sm:grid-cols-3 sm:gap-4 lg:gap-5 xl:grid-cols-4",
                list.isPlaceholderData && "opacity-60",
              )}
            >
              {games.map((p) => (
                <li key={p.id}>
                  <GameCard product={p} sizes="(min-width: 1280px) 290px, (min-width: 640px) 31vw, 46vw" />
                </li>
              ))}
            </ul>
            <CataloguePagination
              path="/gift-games"
              hash="all"
              page={list.data.meta.page}
              totalPages={list.data.meta.totalPages}
              kind={null}
              q={term || null}
              extra={{ ...(keys ? { tags: keys } : {}), ...(budget ? { budget } : {}) }}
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
