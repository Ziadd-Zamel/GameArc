"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { LazySearchSheet } from "@/components/features/search/lazy-search-sheet";

/* Phones: a search icon in the navy bar that opens the full-screen SearchSheet. Hidden from lg. */
export default function MobileSearch() {
  const t = useTranslations("Store.header");
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={t("search")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex size-9 flex-none cursor-pointer items-center justify-center rounded-full text-white outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-lime lg:hidden"
      >
        <Search aria-hidden className="size-5" />
      </button>
      <LazySearchSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
