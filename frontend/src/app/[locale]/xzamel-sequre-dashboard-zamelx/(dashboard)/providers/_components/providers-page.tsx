import { TableErrorState } from "@/components/shared/table/table-states";
import { getProviders } from "@/lib/api/provider.api";
import catchError from "@/lib/utils/catch-error";
import ProvidersTable from "./providers-table";

export default async function ProvidersPage() {
  // Get the providers (three fixed rows: no pagination)
  const [payload, error] = await catchError(() => getProviders());

  // Error state
  if (error !== null) return <TableErrorState error={error} />;

  return <ProvidersTable providers={payload.data} />;
}
