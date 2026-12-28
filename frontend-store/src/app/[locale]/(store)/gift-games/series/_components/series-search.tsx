"use client";

import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { debounce, parseAsString, useQueryState } from "nuqs";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { SeriesGrid } from "../../_components/game-series";
import { findSeries } from "./find-series";

/** Every series with a search over them. They are all here already, so it answers at once; it lives in ?q= */
function Search({ series }: { series: StoreGameSeries[] }) {
  // Translation
  const t = useTranslations("Store.giftGamesPage.series");
  const ts = useTranslations("Store");

  // State
  // The box answers every letter at once; the cards (94 pictures and more) follow when there is time
  const [address, setAddress] = useQueryState("q", parseAsString.withDefault(""));
  const [q, setQ] = React.useState(address);
  const words = React.useDeferredValue(q);
  const input = React.useRef<HTMLInputElement>(null);

  // Variables
  const found = React.useMemo(() => findSeries(series, words), [series, words]);

  const grid = React.useMemo(() => <SeriesGrid series={found} label={t("title")} />, [found, t]);

  // Functions
  const type = (value: string) => {
    setQ(value);
    void setAddress(value || null, value ? { limitUrlUpdates: debounce(300) } : undefined);
  };
  const clear = () => {
    type("");
    input.current?.focus();
  };

  return (
    <div className="container-page flex flex-col gap-5 py-6 lg:gap-6 lg:py-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-5">
        <form
          role="search"
          method="get"
          className="w-full rounded-full shadow-[0_0_0_1px_var(--border-subtle),0_8px_20px_-10px_rgb(11_31_61/0.28)] dark:shadow-none dark:ring-1 dark:ring-line-control md:max-w-sm lg:max-w-md"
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
              placeholder={t("search")}
              aria-label={t("search")}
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
        <p role="status" className="text-[14px] font-semibold text-fg-muted empty:hidden">
          {words.trim() && found.length ? t("count", { n: found.length }) : null}
        </p>
      </div>
      {found.length ? (
        grid
      ) : (
        <CatalogueState
          illustration="search"
          title={ts("shop.noResultsTitle", { q: words.trim() })}
          description={t("noneText")}
          action={
            <Button variant="outline" onClick={clear}>
              {t("all")}
            </Button>
          }
        />
      )}
    </div>
  );
}

export default function SeriesSearch(props: { series: StoreGameSeries[] }) {
  return (
    <NuqsAdapter>
      <Search {...props} />
    </NuqsAdapter>
  );
}
