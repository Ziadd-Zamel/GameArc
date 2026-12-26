"use client";

import * as React from "react";
import Image from "next/image";
import { LayoutGridIcon, SearchIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useShopProducts } from "@/hooks/use-catalog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import TopupAgain from "./topup-again";

/*
 * The top-ups page after its data: the banner with the search, "top up again", the game types as pictures, the games.
 *  - The type only filters the games already on the page: at once, with nothing to load.
 *  - The search asks the API, which knows both languages and forgives typing mistakes; while there is a word, the
 *    results come right under the banner.
 */
export type GameType = { slug: string; name: string; image: string | null; count: number };

const TILE =
  "group/type relative isolate flex h-[104px] w-[104px] flex-none snap-start cursor-pointer items-end overflow-hidden rounded-[18px] bg-navy p-2.5 text-start text-[13px] leading-tight font-bold text-white outline-none transition-[translate,box-shadow] duration-(--duration-base) hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring aria-pressed:shadow-[0_0_0_2px_var(--bg-page),0_0_0_5px_var(--color-lime)] motion-reduce:transition-none sm:h-[128px] sm:w-[132px] sm:p-3 sm:text-[14px] lg:h-[140px] lg:w-auto lg:flex-1 [-webkit-tap-highlight-color:transparent]";

export default function TopupsBrowser({
  products,
  types,
}: {
  products: StoreProductCard[];
  types: GameType[];
}) {
  // Translation
  const t = useTranslations("Store.topupsPage");
  const ts = useTranslations("Store");
  const locale = useLocale();

  // State
  const [q, setQ] = React.useState("");
  const [type, setType] = React.useState<string | null>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const words = q.trim();
  const paused = useDebouncedValue(words, 250);
  const term = words ? paused : "";

  // Queries
  const found = useShopProducts(
    { kind: "TOPUP", limit: 48, ...(term ? { q: term } : {}) },
    term
      ? undefined
      : ({
          data: products,
          meta: { page: 1, limit: 48, total: products.length, totalPages: 1 },
        } as StoreProductsPage),
  );

  // Variables
  const searching = Boolean(words);
  const chosen = types.find((c) => c.slug === type);
  const shown = term
    ? (found.data?.data ?? [])
    : chosen
      ? products.filter((p) => p.category.slug === chosen.slug)
      : products;
  const nothing = Boolean(term) && !found.isFetching && !shown.length;
  const art = types.filter((c) => c.image).slice(0, 5);

  const clear = () => {
    setQ("");
    input.current?.focus();
  };

  return (
    <>
      {/* The banner: the game types' own pictures cut into slanted panels, and the question with the search */}
      <section className="relative isolate w-full overflow-hidden bg-navy text-white">
        <div
          aria-hidden
          className="absolute inset-x-[-8%] top-0 -z-10 flex h-[150px] -skew-x-12 gap-1.5 sm:h-[190px] lg:inset-y-0 lg:start-[44%] lg:end-[-6%] lg:h-auto lg:gap-2.5"
        >
          {art.map((c, i) => (
            <span key={c.slug} className={cn("relative flex-1 overflow-hidden", i > 3 && "max-sm:hidden")}>
              <Image
                src={c.image!}
                alt=""
                fill
                priority={i < 4}
                sizes="(min-width: 1024px) 300px, 45vw"
                className="scale-[1.55] skew-x-12 object-cover object-[50%_30%] lg:scale-[1.35]"
              />
            </span>
          ))}
        </div>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent_20px,var(--color-navy)_150px)] sm:bg-[linear-gradient(to_bottom,transparent_30px,var(--color-navy)_190px)] lg:bg-[linear-gradient(to_right,var(--color-navy)_44%,rgb(11_31_61/0.15)_75%)] lg:rtl:bg-[linear-gradient(to_left,var(--color-navy)_44%,rgb(11_31_61/0.15)_75%)]"
        />
        <div className="container-page pt-[112px] pb-6 sm:pt-[150px] sm:pb-9 lg:py-16">
          <div className="flex flex-col gap-3 lg:max-w-[31rem] lg:gap-4">
            <h1 className="font-heading text-[30px] leading-[1.2] font-extrabold sm:text-[38px] lg:text-[46px]">
              {t("title")}
            </h1>
            <p className="text-[15px] leading-7 text-white/80 lg:text-[17px]">{t("subtitle")}</p>
            <form
              role="search"
              className="mt-1"
              onSubmit={(e) => {
                e.preventDefault();
                input.current?.blur();
              }}
            >
              <InputGroup className="h-14 rounded-[16px] bg-white shadow-[0_14px_30px_-14px_rgb(0_0_0/0.6)] dark:bg-surface">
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
                  placeholder={t("searchPlaceholder")}
                  aria-label={t("searchLabel")}
                />
                {q ? (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton aria-label={ts("search.clear")} onClick={clear}>
                      <XIcon aria-hidden />
                    </InputGroupButton>
                  </InputGroupAddon>
                ) : null}
              </InputGroup>
            </form>
          </div>
        </div>
      </section>

      <div className="container-page flex flex-col gap-8 py-7 lg:gap-10 lg:py-10">
        {searching ? null : (
          <>
            <TopupAgain />
            {types.length > 1 ? (
              <section aria-labelledby="game-types" className="flex flex-col gap-3 lg:gap-4">
                <h2
                  id="game-types"
                  className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]"
                >
                  {t("typesTitle")}
                </h2>
                <div
                  role="group"
                  aria-labelledby="game-types"
                  className="-mx-gutter flex snap-x scroll-px-gutter gap-3 overflow-x-auto px-gutter py-1.5 [scrollbar-width:none] sm:-mx-gutter-sm sm:scroll-px-gutter-sm sm:px-gutter-sm lg:mx-0 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
                >
                  <button type="button" aria-pressed={!chosen} onClick={() => setType(null)} className={TILE}>
                    <LayoutGridIcon
                      aria-hidden
                      className="absolute start-2.5 top-2.5 size-6 text-lime sm:start-3 sm:top-3 sm:size-7"
                    />
                    {t("allTypes")}
                  </button>
                  {types.map((c) => (
                    <button
                      key={c.slug}
                      type="button"
                      aria-pressed={c.slug === type}
                      onClick={() => setType(c.slug === type ? null : c.slug)}
                      className={TILE}
                    >
                      {c.image ? (
                        <Image
                          src={c.image}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 170px, 150px"
                          className="-z-20 scale-125 object-cover object-[50%_60%] transition-[scale] duration-500 group-hover/type:scale-[1.35] motion-reduce:transition-none"
                        />
                      ) : null}
                      <span
                        aria-hidden
                        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(4_12_32/0.92)_8%,rgb(4_12_32/0.1)_65%)]"
                      />
                      {c.name}
                    </button>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}

        <section aria-labelledby="games" className="flex flex-col gap-4 lg:gap-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="games" className="font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]">
              {searching ? t("results") : (chosen?.name ?? t("allGames"))}
            </h2>
            <p role="status" className="text-[14px] font-semibold text-fg-muted">
              {nothing ? null : ts("products", { n: shown.length })}
            </p>
          </div>
          {nothing || !shown.length ? (
            term && found.isFetching ? null : (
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
            )
          ) : (
            <ul
              aria-labelledby="games"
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
      </div>
    </>
  );
}
