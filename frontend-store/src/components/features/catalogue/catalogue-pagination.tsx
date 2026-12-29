import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type * as React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationSummary,
  pageList,
} from "@/components/ui/pagination";
import { Link } from "@/i18n/navigation";

/*
 * Page links for a product list (kit Pagination; the category and store pages): previous / next, page numbers on wider screens, "Page 2 of 5" on
 * phones. Every page is a real link (?page=), keeping the chosen type filter and search. Hidden when there is one page.
 */
export default function CataloguePagination({
  path,
  page,
  totalPages,
  kind,
  q,
  onPage,
  extra,
  hash,
}: {
  path: string;
  page: number;
  totalPages: number;
  kind: ProductKind | null;
  /** The search words (the store page), kept on every page link */
  q?: string | null;
  /** Anything else the page links must keep */
  extra?: Record<string, string>;
  /** The id of the list, so a new page opens at the list and not at the top */
  hash?: string;
  /** Changes the page in place (the store page); without it the links load the page */
  onPage?: (page: number) => void;
}) {
  // Translation
  const t = useTranslations("Store.category");

  if (totalPages <= 1) return null;

  const href = (n: number) => {
    const query = new URLSearchParams(extra);
    if (q) query.set("q", q);
    if (kind) query.set("kind", kind);
    if (n > 1) query.set("page", String(n));
    const qs = query.toString();
    return `${path}${qs ? `?${qs}` : ""}${hash ? `#${hash}` : ""}`;
  };

  // A plain click changes the page in place; a new tab still gets the link
  const pick = (n: number) =>
    onPage
      ? (e: React.MouseEvent) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          onPage(n);
        }
      : undefined;

  return (
    <Pagination aria-label={t("pages")} className="pt-4">
      {page > 1 ? (
        <PaginationPrevious asChild label={t("previous")}>
          <Link href={href(page - 1)} onClick={pick(page - 1)} rel="prev" aria-label={t("previous")}>
            <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
            <span className="max-[639px]:sr-only">{t("previous")}</span>
          </Link>
        </PaginationPrevious>
      ) : (
        <PaginationPrevious label={t("previous")} disabled />
      )}

      <PaginationContent>
        {pageList(page, totalPages).map((n, i) =>
          n === "gap" ? (
            <PaginationItem key={`gap-${i}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={n}>
              <PaginationLink asChild isActive={n === page}>
                <Link href={href(n)} onClick={pick(n)} aria-label={t("page", { n })}>
                  {n}
                </Link>
              </PaginationLink>
            </PaginationItem>
          ),
        )}
      </PaginationContent>
      <PaginationSummary>{t("pageOf", { n: page, total: totalPages })}</PaginationSummary>

      {page < totalPages ? (
        <PaginationNext asChild label={t("next")}>
          <Link href={href(page + 1)} onClick={pick(page + 1)} rel="next" aria-label={t("next")}>
            <span className="max-[639px]:sr-only">{t("next")}</span>
            <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
          </Link>
        </PaginationNext>
      ) : (
        <PaginationNext label={t("next")} disabled />
      )}
    </Pagination>
  );
}
