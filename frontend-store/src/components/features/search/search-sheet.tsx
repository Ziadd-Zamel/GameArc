"use client";

import * as React from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog as DialogPrimitive } from "radix-ui";

import { SearchInput } from "@/components/features/search/search-input";
import { SearchResults } from "@/components/features/search/search-results";
import { useRouter } from "@/i18n/navigation";

/*
 * SearchSheet (phones): a full-height sheet that rises from the bottom. The store's search field sits pinned at the
 * top on the tinted panel (as the kit places inputs), with a close button; under it the results appear as the store's own product cards, two across. Enter opens the
 * full results page.
 */
function SearchSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useTranslations("Store.search");
  const th = useTranslations("Store.header");
  const router = useRouter();
  const [q, setQ] = React.useState("");

  const change = (next: boolean) => {
    onOpenChange(next);
    if (!next) setQ("");
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={change}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-navy/55 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 top-[max(12px,env(safe-area-inset-top))] bottom-0 z-50 flex flex-col overflow-hidden rounded-t-[24px] bg-page shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300 motion-reduce:animate-none"
        >
          <DialogPrimitive.Title className="sr-only">{t("title")}</DialogPrimitive.Title>
          <div className="flex flex-none flex-col gap-3 border-b border-line-subtle bg-field-panel px-4 pt-2.5 pb-4">
            <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-line-control" />
            <div className="flex items-center gap-2">
              <form
                role="search"
                className="min-w-0 flex-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  const words = q.trim();
                  if (!words) return;
                  change(false);
                  router.push({ pathname: "/products", query: { q: words } });
                }}
              >
                <SearchInput
                  autoFocus
                  name="q"
                  autoComplete="off"
                  enterKeyHint="search"
                  placeholder={th("search")}
                  aria-label={th("search")}
                  clearLabel={t("clear")}
                  onInput={(e) => setQ(e.currentTarget.value)}
                />
              </form>
              <DialogPrimitive.Close
                aria-label={t("close")}
                className="flex size-10 flex-none cursor-pointer items-center justify-center rounded-full bg-surface text-fg-strong outline-none transition-colors hover:bg-hover focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <X aria-hidden className="size-5" />
              </DialogPrimitive.Close>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
            <SearchResults q={q} onPick={() => change(false)} limit={12} />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export { SearchSheet };
