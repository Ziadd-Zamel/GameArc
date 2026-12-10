import { TableErrorState } from "@/components/shared/table/table-states";
import { getZones } from "@/lib/api/zone.api";
import catchError from "@/lib/utils/catch-error";
import ZonesTable from "./zones-table";

interface ZonesPageProps {
  search?: string;
  status?: ZoneStatus;
}

export default async function ZonesPage({ search, status }: ZonesPageProps) {
  // Get the zones (a handful of countries: one page holds them all)
  const [payload, error] = await catchError(() => getZones({ search, status }));

  // Error state
  if (error !== null) return <TableErrorState error={error} />;

  return <ZonesTable zones={payload.data} />;
}
