import { TableErrorState } from "@/components/shared/table/table-states";
import { getAvatars } from "@/lib/api/avatar.api";
import catchError from "@/lib/utils/catch-error";
import AvatarsTable from "./avatars-table";

type AvatarsPageProps = {
  page: number;
  per_page: number;
  status?: AvatarStatus;
};

export default async function AvatarsPage({
  page,
  per_page,
  status,
}: AvatarsPageProps) {
  // Get the avatars
  const [payload, error] = await catchError(() =>
    getAvatars({ page, per_page, status }),
  );

  // Error state
  if (error !== null) return <TableErrorState error={error} />;

  return (
    <AvatarsTable
      avatars={payload.data}
      page={page}
      limit={per_page}
      totalPages={payload.meta.totalPages || 1}
    />
  );
}
