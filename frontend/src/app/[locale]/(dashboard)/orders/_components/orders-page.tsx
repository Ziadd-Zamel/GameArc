import { TableErrorState } from "@/components/shared/table/table-states";
import { getOrders } from "@/lib/api/order.api";
import catchError from "@/lib/utils/catch-error";
import OrdersTable from "./orders-table";

interface OrdersPageProps {
  page: number;
  per_page: number;
  search?: string;
  status?: OrderStatus;
  test?: "true" | "false";
}

export default async function OrdersPage({ page, per_page, search, status, test }: OrdersPageProps) {
  const [payload, error] = await catchError(() => getOrders({ page, per_page, search, status, test }));
  if (error !== null) return <TableErrorState error={error} />;

  return (
    <OrdersTable
      orders={payload.data}
      counts={payload.counts}
      responsePagination={payload.meta}
      pagination={{ currentPage: page, limit: per_page }}
    />
  );
}
