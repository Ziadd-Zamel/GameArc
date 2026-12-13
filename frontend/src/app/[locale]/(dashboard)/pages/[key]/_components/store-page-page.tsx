import { PageErrorState } from "@/components/shared/page-states";
import { getStorePage } from "@/lib/api/store-page.api";
import catchError from "@/lib/utils/catch-error";
import StorePageForm from "./store-page-form";

export default async function StorePagePage({
  pageKey,
}: {
  pageKey: StorePageKey;
}) {
  // Page content
  const [page, error] = await catchError(() => getStorePage(pageKey));

  // Error State
  if (error !== null) return <PageErrorState error={error} />;

  return <StorePageForm page={page} />;
}
