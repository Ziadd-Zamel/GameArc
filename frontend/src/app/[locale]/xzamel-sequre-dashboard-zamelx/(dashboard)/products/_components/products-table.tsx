"use client";

import { CircleCheck, Eye, Gift, Package, Store, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import ProductsFilters from "./products-filters";
import ProductsRowActionsMenu from "./products-row-actions-menu";
import { DASHBOARD_PATH } from "@/config/routes";

const PRODUCTS_COLUMNS = [
  { headName: "Products.product", className: "text-start" },
  { headName: "Products.category" },
  { headName: "Products.kind" },
  { headName: "Products.link" },
  { headName: "Products.status" },
  { headName: "Products.health" },
  { headName: "Products.on_home" },
  { headName: "Products.actions", className: "w-[150px]" },
];

const KIND_ICON = { TOPUP: Zap, GIFT_CARD: Gift } as const;

type ProductsTableProps = {
  products: ProductListRow[];
  categories: CategoryListItem[];
  responsePagination: Paginated<ProductListRow>["meta"];
  pagination: { currentPage: number; limit: number };
};

export default function ProductsTable({
  products,
  categories,
  responsePagination,
  pagination,
}: ProductsTableProps) {
  // Translation
  const t = useTranslations("Products");
  const locale = useLocale();
  const router = useRouter();

  const nameOf = (item: { nameEn: string; nameAr: string }) =>
    locale === "ar" ? item.nameAr : item.nameEn;

  return (
    <div className="relative">
      <PageHeader
        title={t("title")}
        description={t("description", { count: responsePagination.total })}
        linkLabel={t("add_product")}
        href={`${DASHBOARD_PATH}/products/add-edit-products`}
      />

      <ProductsFilters categories={categories} />

      <TableBuilder<ProductListRow>
        tableHeadNames={PRODUCTS_COLUMNS}
        tableData={products}
        pagination={
          responsePagination.total > pagination.limit ? pagination : undefined
        }
        totalPages={responsePagination.totalPages || 1}
        renderRow={(product) => {
          const KindIcon = KIND_ICON[product.kind];
          const viewHref = `${DASHBOARD_PATH}/products/add-edit-products/${product.id}?mode=view`;

          return (
            <TableRow
              key={product.id}
              className="cursor-pointer"
              onClick={() => router.push(viewHref)}
            >
              {/* Picture and name */}
              <TableCell className="text-start">
                <div className="flex items-center gap-3">
                  {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- our API's upload
                    <img
                      src={product.imageUrl}
                      alt=""
                      className="size-11 shrink-0 rounded-md object-cover ring-1 ring-border-default"
                    />
                  ) : (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-surface-neutral text-weaker">
                      <Package className="size-5" />
                    </span>
                  )}
                  <span className="truncate font-semibold text-strong">
                    {nameOf(product)}
                  </span>
                </div>
              </TableCell>

              {/* Category */}
              <TableCell>
                <span className="text-sm text-weak">
                  {nameOf(product.category)}
                </span>
              </TableCell>

              {/* Top-up or gift card */}
              <TableCell>
                <div className="flex justify-center">
                  <Badge
                    variant={product.kind === "TOPUP" ? "info" : "secondary"}
                    tone="subtle"
                    shape="rounded"
                  >
                    <KindIcon className="size-3.5" />
                    {t(`kinds.${product.kind}`)}
                  </Badge>
                </div>
              </TableCell>

              {/* Store link */}
              <TableCell>
                <span dir="ltr" className="text-sm text-weak">
                  /products/{product.slug}
                </span>
              </TableCell>

              {/* Status */}
              <TableCell>
                <div className="flex justify-center">
                  <Badge
                    variant={product.isActive ? "success" : "error"}
                    tone="subtle"
                    shape="rounded"
                  >
                    {product.isActive ? t("active") : t("inactive")}
                  </Badge>
                </div>
              </TableCell>

              {/* Can its packages be sold, and at a profit? */}
              <TableCell>
                <div className="flex flex-col items-center gap-1">
                  {product.health.packages === 0 ? (
                    <Badge variant="neutral" tone="subtle" shape="rounded">
                      {t("health_no_packages")}
                    </Badge>
                  ) : product.health.atLoss + product.health.noStock === 0 ? (
                    <span className="flex items-center gap-1 text-xs font-medium text-success">
                      <CircleCheck className="size-3.5" />
                      {t("health_ok")}
                    </span>
                  ) : (
                    <>
                      {product.health.atLoss > 0 && (
                        <Badge variant="error" tone="subtle" shape="rounded">
                          {t("health_at_loss", {
                            count: product.health.atLoss,
                          })}
                        </Badge>
                      )}
                      {product.health.noStock > 0 && (
                        <Badge variant="warning" tone="subtle" shape="rounded">
                          {t("health_no_stock", {
                            count: product.health.noStock,
                          })}
                        </Badge>
                      )}
                    </>
                  )}
                </div>
              </TableCell>

              {/* Shown on the home page */}
              <TableCell>
                <div className="flex justify-center">
                  <Badge
                    variant={product.showOnHome ? "primary" : "neutral"}
                    tone="subtle"
                    shape="rounded"
                  >
                    {product.showOnHome ? t("shown") : t("hidden")}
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
                    <Link href={viewHref}>
                      <Eye className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg"
                    aria-label={t("preview_store")}
                    title={t("preview_store")}
                    asChild
                  >
                    <Link href={`${DASHBOARD_PATH}/products/preview/${product.id}`}>
                      <Store className="size-4" />
                    </Link>
                  </Button>
                  <ProductsRowActionsMenu product={product} />
                </div>
              </TableCell>
            </TableRow>
          );
        }}
      />
    </div>
  );
}
