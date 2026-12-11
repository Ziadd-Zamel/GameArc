"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";

type Props = {
  pagination: {
    currentPage: number;
    limit: number;
  };
  totalPages: number;
  hidePageRows?: boolean;
  /** Custom URL param names (e.g. ledger: { page: "ledger_page", perPage: "ledger_per_page" }) */
  paramNames?: { page: string; perPage: string };
};

// The API caps a page at 100 rows
const PAGE_SIZE_OPTIONS = [15, 30, 50, 100] as const;
const COMPACT_QUERY = "(max-width: 639px)";

function useIsCompactPagination() {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(COMPACT_QUERY);
    const onChange = () => setIsCompact(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isCompact;
}

export default function TablePagination({
  pagination,
  totalPages,
  hidePageRows,
  paramNames = { page: "page", perPage: "per_page" },
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations();
  const isCompact = useIsCompactPagination();

  const urlPerPage = Number(searchParams.get(paramNames.perPage));
  const rowsPerPage = PAGE_SIZE_OPTIONS.includes(
    urlPerPage as (typeof PAGE_SIZE_OPTIONS)[number],
  )
    ? urlPerPage
    : pagination.limit;

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(paramNames.page, newPage.toString());
    params.set(paramNames.perPage, rowsPerPage.toString());
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleRowsPerPageChange = (newLimit: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(paramNames.page, "1");
    params.set(paramNames.perPage, newLimit);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    const maxVisiblePages = isCompact ? 3 : 5;
    const halfMaxVisible = Math.floor(maxVisiblePages / 2);
    let startPage = Math.max(1, pagination.currentPage - halfMaxVisible);
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) {
        pages.push("ellipsis");
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push("ellipsis");
      }
      pages.push(totalPages);
    }

    return pages;
  };

  const pages = getPageNumbers();
  const hasPrevious = pagination.currentPage > 1;
  const hasNext = pagination.currentPage < totalPages;

  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col items-center gap-3 rounded-b-4xl border-t border-t-border-default bg-surface-raised px-3 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-4",
        !hidePageRows ? "sm:justify-between" : "sm:justify-center",
      )}
    >
      {/* Pages — centered on mobile */}
      <div className="flex max-w-full flex-wrap items-center justify-center gap-0.5 sm:justify-start sm:gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="mx-0.5 size-8 shrink-0 text-weak hover:bg-surface-neutral sm:mx-2"
          disabled={!hasPrevious}
          onClick={() =>
            hasPrevious && handlePageChange(pagination.currentPage - 1)
          }
        >
          {/* Previous: points back in the reading direction */}
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
        </Button>
        {pages.map((page, index) =>
          page === "ellipsis" ? (
            <div
              key={`ellipsis-before-${pages[index + 1] ?? "end"}`}
              className="flex size-7 shrink-0 items-center justify-center sm:size-8"
            >
              <MoreHorizontal className="h-4 w-4 text-weakest" />
            </div>
          ) : (
            <Button
              key={page}
              variant={pagination.currentPage === page ? "default" : "ghost"}
              size="icon"
              className={cn(
                "size-7 shrink-0 text-xs sm:size-6",
                pagination.currentPage === page
                  ? "bg-brand-primary-weakest font-bold text-brand-primary hover:bg-brand-primary-weakest"
                  : "text-weak hover:bg-surface-neutral",
              )}
              onClick={() => handlePageChange(page as number)}
            >
              {page}
            </Button>
          ),
        )}

        <Button
          variant="ghost"
          size="icon"
          className="mx-0.5 size-8 shrink-0 text-weak hover:bg-surface-neutral sm:mx-2"
          disabled={!hasNext}
          onClick={() =>
            hasNext && handlePageChange(pagination.currentPage + 1)
          }
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </Button>
      </div>

      {/* Rows per page — centered on mobile */}
      {!hidePageRows && (
        <div className="flex shrink-0 items-center justify-center gap-2 sm:justify-end">
          <Label className="max-w-[10rem] truncate text-xs text-weaker sm:max-w-none sm:text-sm sm:whitespace-nowrap">
            {t("Common.row")}
          </Label>
          <Select
            value={rowsPerPage.toString()}
            onValueChange={handleRowsPerPageChange}
          >
            <SelectTrigger className="h-7 w-[60px] sm:h-6" size={"dashboard"}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              align="end"
              className="w-[70px]! max-w-[70px]! rounded-sm "
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <SelectItem key={size} value={size.toString()}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
