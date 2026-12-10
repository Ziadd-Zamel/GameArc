import { TableErrorState } from "@/components/shared/table/table-states";
import { getRegions } from "@/lib/api/region.api";
import catchError from "@/lib/utils/catch-error";
import { withFlag } from "@/lib/utils/region-flag";
import RegionsTable from "./regions-table";

interface RegionsPageProps {
  page: number;
  per_page: number;
  search?: string;
  status?: RegionStatus;
}

export default async function RegionsPage({
  page,
  per_page,
  search,
  status,
}: RegionsPageProps) {
  const [payload, error] = await catchError(() =>
    getRegions({ page, per_page, search, status }),
  );

  // Error state
  if (error !== null) return <TableErrorState error={error} />;

  return (
    <RegionsTable
      regions={payload.data.map(withFlag)}
      responsePagination={payload.meta}
      pagination={{ currentPage: page, limit: per_page }}
    />
  );
}
