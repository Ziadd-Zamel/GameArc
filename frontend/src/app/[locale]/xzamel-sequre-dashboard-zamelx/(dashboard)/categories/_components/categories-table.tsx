"use client";

import { Eye, FolderTree } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import {
  SortableRow,
  SortableRowsContext,
  useSortableRows,
} from "@/components/shared/table/sortable-rows";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import { useSortCategories } from "../_hooks/use-category";
import CategoriesFilters from "./categories-filters";
import CategoriesRowActionsMenu from "./categories-row-actions-menu";
import { DASHBOARD_PATH } from "@/config/routes";

const CATEGORIES_COLUMNS = [
  { headName: "Categories.order", className: "w-10" },
  { headName: "Categories.category", className: "text-start" },
  { headName: "Categories.link" },
  { headName: "Categories.status" },
  { headName: "Categories.on_home" },
  { headName: "Categories.actions", className: "w-[100px]" },
];

export const categoryName = (
  category: Pick<CategoryListItem, "nameAr" | "nameEn">,
  locale: string,
) => (locale === "ar" ? category.nameAr : category.nameEn);

type CategoriesTableProps = {
  categories: CategoryListItem[];
  canSort: boolean;
  responsePagination: Paginated<CategoryListItem>["meta"];
  pagination: { currentPage: number; limit: number };
};

export default function CategoriesTable({
  categories,
  canSort,
  responsePagination,
  pagination,
}: CategoriesTableProps) {
  // Translation
  const t = useTranslations("Categories");
  const locale = useLocale();
  const router = useRouter();

  // Drag and drop order
  const { sortCategories } = useSortCategories();
  const { items, handleDragEnd } = useSortableRows(categories, sortCategories);

  return (
    <div className="relative">
      <PageHeader
        title={t("title")}
        description={t("description", { count: responsePagination.total })}
        linkLabel={t("add_category")}
        href={`${DASHBOARD_PATH}/categories/add-edit-categories`}
      />

      <CategoriesFilters />

      <SortableRowsContext
        ids={items.map((c) => c.id)}
        onDragEnd={handleDragEnd}
      >
        <TableBuilder<CategoryListItem>
          tableHeadNames={CATEGORIES_COLUMNS}
          tableData={items}
          pagination={
            responsePagination.total > pagination.limit ? pagination : undefined
          }
          totalPages={responsePagination.totalPages || 1}
          renderRow={(category) => (
            <SortableRow
              key={category.id}
              id={category.id}
              disabled={!canSort}
              handleLabel={canSort ? t("drag_to_sort") : t("sort_disabled")}
              className="cursor-pointer"
              onClick={() =>
                router.push(
                  `${DASHBOARD_PATH}/categories/add-edit-categories/${category.id}?mode=view`,
                )
              }
            >
              {/* Picture and name */}
              <TableCell className="text-start">
                <div className="flex items-center gap-3">
                  {category.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- our API's upload
                    <img
                      src={category.imageUrl}
                      alt=""
                      className="size-10 shrink-0 rounded-sm object-cover ring-1 ring-border-default"
                    />
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-surface-neutral text-weaker">
                      <FolderTree className="size-5" />
                    </span>
                  )}
                  <span className="truncate font-semibold text-strong">
                    {categoryName(category, locale)}
                  </span>
                </div>
              </TableCell>

              {/* Store link */}
              <TableCell>
                <span dir="ltr" className="text-sm text-weak">
                  /{category.slug}
                </span>
              </TableCell>

              {/* Status */}
              <TableCell>
                <div className="flex justify-center">
                  <Badge
                    variant={category.isActive ? "success" : "error"}
                    tone="subtle"
                    shape="rounded"
                  >
                    {category.isActive ? t("active") : t("inactive")}
                  </Badge>
                </div>
              </TableCell>

              {/* Shown on the home page */}
              <TableCell>
                <div className="flex justify-center">
                  <Badge
                    variant={category.showOnHome ? "primary" : "neutral"}
                    tone="subtle"
                    shape="rounded"
                  >
                    {category.showOnHome ? t("shown") : t("hidden")}
                  </Badge>
                </div>
              </TableCell>

              <TableCell onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg"
                    aria-label={t("view")}
                    asChild
                  >
                    <Link
                      href={`${DASHBOARD_PATH}/categories/add-edit-categories/${category.id}?mode=view`}
                    >
                      <Eye className="size-4" />
                    </Link>
                  </Button>
                  <CategoriesRowActionsMenu category={category} />
                </div>
              </TableCell>
            </SortableRow>
          )}
        />
      </SortableRowsContext>
    </div>
  );
}
