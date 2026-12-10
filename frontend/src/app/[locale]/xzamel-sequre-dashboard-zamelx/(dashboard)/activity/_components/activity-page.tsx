import { TableErrorState } from "@/components/shared/table/table-states";
import { getActivity } from "@/lib/api/activity.api";
import catchError from "@/lib/utils/catch-error";
import ActivityTable from "./activity-table";

interface ActivityPageProps {
  page: number;
  per_page: number;
  search?: string;
  area?: ActivityArea;
  level?: ActivityLevel;
  by?: "person" | "system";
}

export default async function ActivityPage(props: ActivityPageProps) {
  const [payload, error] = await catchError(() => getActivity(props));
  if (error !== null) return <TableErrorState error={error} />;

  return (
    <ActivityTable
      logs={payload.data}
      lastDay={payload.lastDay}
      responsePagination={payload.meta}
      pagination={{ currentPage: props.page, limit: props.per_page }}
    />
  );
}
