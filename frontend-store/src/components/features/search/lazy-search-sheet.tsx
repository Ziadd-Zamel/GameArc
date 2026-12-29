"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { afterLoad } from "@/lib/utils/after-load";

const load = () => import("@/components/features/search/search-sheet");
const SearchSheet = dynamic(() => load().then((m) => m.SearchSheet), { ssr: false });

/** SearchSheet, whose code is fetched once the page has loaded (or at the first tap), so it opens at once */
export function LazySearchSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [used, setUsed] = React.useState(false);
  if (open && !used) setUsed(true);
  React.useEffect(() => afterLoad(() => void load().catch(() => {})), []);
  return used ? <SearchSheet open={open} onOpenChange={onOpenChange} /> : null;
}
