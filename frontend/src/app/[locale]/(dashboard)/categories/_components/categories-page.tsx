import { TableErrorState } from "@/components/shared/table/table-states";
import { getCategories } from "@/lib/api/category.api";
import catchError from "@/lib/utils/catch-error";
import CategoriesTable from "./categories-table";

interface CategoriesPageProps {
  page: number;
  per_page: number;
  search?: string;
  status?: CategoryStatus;
}

export default async function CategoriesPage({
  page,
  per_page,
  search,
  status,
}: CategoriesPageProps) {
  const [payload, error] = await catchError(() =>
    getCategories({ page, per_page, search, status }),
  );

  // Error state
  if (error !== null) return <TableErrorState error={error} />;

  return (
    <CategoriesTable
      categories={payload.data}
      // The order is only changed with nothing hidden by a search or status filter
      canSort={!search && !status}
      responsePagination={payload.meta}
      pagination={{ currentPage: page, limit: per_page }}
    />
  );
}
