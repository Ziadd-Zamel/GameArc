import { TableErrorState } from "@/components/shared/table/table-states";
import { getPixelPathOptions, getTrackingPixels } from "@/lib/api/analytics.api";
import { getSessionToken } from "@/lib/auth/session";
import catchError from "@/lib/utils/catch-error";
import PixelsTable from "./pixels-table";

export default async function PixelsPage() {
  const [[data, error], options, session] = await Promise.all([
    catchError(() => getTrackingPixels()),
    // The picker still takes typed paths without these, so a failure here is not an error
    getPixelPathOptions(),
    getSessionToken(),
  ]);
  if (error !== null) return <TableErrorState error={error} />;

  return (
    <PixelsTable
      pixels={data.items}
      pathOptions={options.ok ? options.data : []}
      // Editing needs settings:write, which every admin role has today
      canEdit={session?.role === "ADMIN"}
    />
  );
}
