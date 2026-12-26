import { TableErrorState } from "@/components/shared/table/table-states";
import { getCategories } from "@/lib/api/category.api";
import { getProducts } from "@/lib/api/product.api";
import catchError from "@/lib/utils/catch-error";
import ProductsTable from "./products-table";

interface ProductsPageProps {
  page: number;
  per_page: number;
  search?: string;
  status?: ProductStatus;
  kind?: ProductKind;
  categoryId?: string;
}

export default async function ProductsPage({ page, per_page, ...filters }: ProductsPageProps) {
  const [[payload, error], [categories]] = await Promise.all([
    catchError(() => getProducts({ page, per_page, ...filters, withoutSteam: true })),
    // For the category filter; the list still works without it
    catchError(() => getCategories({ per_page: 100 })),
  ]);

  // Error state
  if (error !== null) return <TableErrorState error={error} />;

  return (
    <ProductsTable
      products={payload.data}
      categories={categories?.data ?? []}
      responsePagination={payload.meta}
      pagination={{ currentPage: page, limit: per_page }}
    />
  );
}
