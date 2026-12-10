import { TableErrorState } from "@/components/shared/table/table-states";
import { getCustomers } from "@/lib/api/customer.api";
import { getZones } from "@/lib/api/zone.api";
import catchError from "@/lib/utils/catch-error";
import CustomersTable from "./customers-table";

interface CustomersPageProps {
  page: number;
  per_page: number;
  search?: string;
  status?: CustomerStatus;
  zone_id?: string;
}

export default async function CustomersPage({
  page,
  per_page,
  search,
  status,
  zone_id,
}: CustomersPageProps) {
  const [[payload, error], [zones]] = await Promise.all([
    catchError(() => getCustomers({ page, per_page, search, status, zone_id })),
    // The zone filter is optional: without zones the list still shows
    catchError(() => getZones()),
  ]);

  if (error !== null) return <TableErrorState error={error} />;

  return (
    <CustomersTable
      customers={payload.data}
      zones={zones?.data ?? []}
      responsePagination={payload.meta}
      pagination={{
        currentPage: page,
        limit: per_page,
      }}
    />
  );
}
