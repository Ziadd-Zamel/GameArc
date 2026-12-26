"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeftIcon, SearchIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import { Price } from "@/components/features/catalogue/price";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useProductSearch } from "@/hooks/use-catalog";
import { Link, useRouter } from "@/i18n/navigation";
import { errorMessage } from "@/lib/errors";
import { useTypedNames } from "./use-typed-names";

/** The pages that have this search, by the name of their words */
export type HeroTexts = "topupsPage" | "giftCardsPage";

/** Products with a word that starts with what was typed come first: "pu" is PUBG before Silver Palace */
function bestFirst(products: StoreProductCard[], term: string) {
  const typed = term.toLowerCase();
  const starts = (p: StoreProductCard) =>
    [p.name.toLowerCase(), p.slug.replaceAll("-", " ")].some((name) => ` ${name}`.includes(` ${typed}`));
  return [...products.filter(starts), ...products.filter((p) => !starts(p))];
}

/*
 * A page banner's search, for one kind of product. While it rests, its placeholder types out names of products on
 * sale. The ones that match
 * open under it with their prices while typing (the API knows both languages and forgives typing mistakes). Enter or
 * the lime button opens the first, the arrows move through them, Escape closes.
 */
export default function HeroSearch({
  kind,
  texts,
  names,
}: {
  kind: "TOPUP" | "GIFT_CARD";
  texts: HeroTexts;
  names: string[];
}) {
  // Translation
  const t = useTranslations(`Store.${texts}`);
  const ts = useTranslations("Store.search");
  const locale = useLocale();
  const router = useRouter();

  // State
  const [q, setQ] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLFormElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const list = React.useId();
  const term = q.trim();
  const typed = useTypedNames(names, open || Boolean(q));

  // Queries
  const search = useProductSearch(term, { kind, limit: 6, minLength: 1, delay: 200 });

  // Variables
  const found = bestFirst(term ? (search.data?.data ?? []) : [], term).map((p) =>
    toCatalogueProduct(p, locale),
  );
  const waiting = !search.data && !search.isError;
  const shown = open && Boolean(term);

  // Functions
  const move = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      input.current?.focus();
      setOpen(false);
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const stops = [input.current, ...(root.current?.querySelectorAll<HTMLElement>("[data-found]") ?? [])];
    const next =
      stops[stops.indexOf(document.activeElement as HTMLElement) + (e.key === "ArrowDown" ? 1 : -1)];
    if (!next) return;
    e.preventDefault();
    next.focus();
  };

  return (
    <form
      ref={root}
      role="search"
      className="relative z-10 w-full max-w-[720px]"
      onSubmit={(e) => {
        e.preventDefault();
        if (found[0]) router.push(found[0].href);
        else input.current?.focus();
      }}
      onKeyDown={move}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <InputGroup className="h-[62px] bg-surface ps-5 pe-2 shadow-[0_0_0_2px_var(--color-lime),0_0_0_7px_rgb(182_230_62/0.24),0_22px_44px_-20px_rgb(11_31_61/0.6)]! has-[input:focus]:shadow-[0_0_0_3px_var(--color-lime),0_0_0_10px_rgb(182_230_62/0.3),0_22px_44px_-20px_rgb(11_31_61/0.6)]! lg:h-[76px] lg:ps-8 lg:pe-2.5">
        <InputGroupInput
          ref={input}
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          maxLength={80}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={typed ?? t("which")}
          aria-label={t("which")}
          aria-controls={shown ? list : undefined}
          className="text-[16px] font-medium lg:text-[20px]"
        />
        {q ? (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              aria-label={ts("clear")}
              onClick={() => {
                setQ("");
                input.current?.focus();
              }}
            >
              <XIcon aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        ) : null}
        <Button
          type="submit"
          aria-label={t("search")}
          className="order-last size-[46px] flex-none rounded-full p-0 lg:size-14"
        >
          <SearchIcon aria-hidden className="size-5 lg:size-6" />
        </Button>
      </InputGroup>

      {shown ? (
        <div
          id={list}
          className="absolute inset-x-0 top-[calc(100%+14px)] overflow-hidden rounded-[22px] bg-surface p-2 text-start text-fg-strong shadow-[0_0_0_1px_var(--card-edge),0_30px_60px_-20px_rgb(11_31_61/0.55)]"
        >
          {found.length ? (
            <ul>
              {found.map((p) => (
                <li key={p.id}>
                  <Link
                    href={p.href}
                    data-found
                    className="flex items-center gap-3 rounded-[16px] p-2 text-fg-strong no-underline outline-none hover:bg-hover focus-visible:bg-hover focus-visible:shadow-[inset_0_0_0_2px_var(--color-lime)]"
                  >
                    <span
                      className={cn(
                        "relative block h-12 flex-none overflow-hidden bg-sunken",
                        kind === "GIFT_CARD" ? "w-[34px] rounded-[6px]" : "w-12 rounded-[12px]",
                      )}
                    >
                      {p.art ? (
                        <Image src={p.art.src} alt="" fill sizes="48px" className="object-cover" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[15px] font-bold lg:text-[16px]">
                      {p.name}
                    </span>
                    {p.fromPrice !== null ? <Price amount={p.fromPrice} size="sm" from /> : null}
                    <ChevronLeftIcon
                      aria-hidden
                      className="size-[18px] flex-none text-fg-muted ltr:rotate-180"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-3 py-4 text-center text-[15px] text-fg-body">
              {waiting
                ? ts("loading")
                : search.isError
                  ? errorMessage(search.error, locale === "ar" ? "ar" : "en")
                  : t("notFound")}
            </p>
          )}
        </div>
      ) : null}
    </form>
  );
}
