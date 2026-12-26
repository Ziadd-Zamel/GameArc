import { TableErrorState } from "@/components/shared/table/table-states";
import { getReviews } from "@/lib/api/review.api";
import { getSessionToken } from "@/lib/auth/session";
import catchError from "@/lib/utils/catch-error";
import ReviewsTable from "./reviews-table";

interface ReviewsPageProps {
  page: number;
  per_page: number;
  status?: ReviewStatus;
}

export default async function ReviewsPage(props: ReviewsPageProps) {
  const [[payload, error], session] = await Promise.all([
    catchError(() => getReviews(props)),
    getSessionToken(),
  ]);
  if (error !== null) return <TableErrorState error={error} />;

  return (
    <ReviewsTable
      reviews={payload.data}
      pending={payload.pending}
      responsePagination={payload.meta}
      pagination={{ currentPage: props.page, limit: props.per_page }}
      // Approving needs reviews:write, which every admin role has today
      canEdit={session?.role === "ADMIN"}
    />
  );
}
