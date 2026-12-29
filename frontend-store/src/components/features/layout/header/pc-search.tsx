"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import { SearchInput } from "@/components/features/search/search-input";
import { useRouter } from "@/i18n/navigation";

const load = () => import("@/components/features/search/search-results");
/** Fetched when the shopper reaches the field, so it is there by the first letters */
const SearchResults = dynamic(() => load().then((m) => m.SearchResults), { ssr: false });

/* Desktop search: the white pill with the lime "Search" button, live results under it. Enter opens /products?q=. */
export default function PCSearch() {
  const t = useTranslations("Store.header");
  const ts = useTranslations("Store.search");
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [open, setOpen] = React.useState(false);

  return (
    <div
      className="relative w-full min-w-0"
      onFocus={() => {
        setOpen(true);
        void load().catch(() => {});
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <form
        className="min-w-0"
        role="search"
        data-field-size="md"
        onSubmit={(e) => {
          e.preventDefault();
          const words = q.trim();
          if (!words) return;
          setOpen(false);
          router.push({ pathname: "/shop", query: { q: words } });
        }}
      >
        <SearchInput
          name="q"
          autoComplete="off"
          enterKeyHint="search"
          placeholder={t("search")}
          aria-label={t("search")}
          clearLabel={ts("clear")}
          submitLabel={t("searchBtn")}
          className="bg-white text-navy in-data-[field-size=md]:pe-0 [&_input]:text-navy [&_input]:placeholder:text-[#6b7a90] [&_[data-slot=input-group-addon]]:text-[#6b7a90]"
          onInput={(e) => {
            setQ(e.currentTarget.value);
            setOpen(true);
          }}
        />
      </form>
      {open && q.trim().length >= 2 ? (
        <div className="absolute top-full left-1/2 z-50 mt-3 w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-[20px] border border-line-subtle bg-surface text-fg-strong shadow-lg">
          <SearchResults q={q} layout="row" limit={4} onPick={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}
