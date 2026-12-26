import { TableErrorState } from "@/components/shared/table/table-states";
import { getCoupons } from "@/lib/api/coupon.api";
import { getSettings } from "@/lib/api/settings.api";
import { getSessionToken } from "@/lib/auth/session";
import catchError from "@/lib/utils/catch-error";
import CouponsTable from "./coupons-table";
import FirstPurchaseForm from "./first-purchase-form";

interface DiscountsPageProps {
  page: number;
  per_page: number;
  search?: string;
}

export default async function DiscountsPage(props: DiscountsPageProps) {
  const [[coupons, error], [settings, settingsError], session] = await Promise.all([
    catchError(() => getCoupons(props)),
    catchError(() => getSettings()),
    getSessionToken(),
  ]);
  if (error !== null) return <TableErrorState error={error} />;
  // Editing needs discounts:write and settings:write, which every admin role has today
  const canEdit = session?.role === "ADMIN";

  return (
    <CouponsTable
      coupons={coupons.data}
      responsePagination={coupons.meta}
      pagination={{ currentPage: props.page, limit: props.per_page }}
      searched={Boolean(props.search)}
      canEdit={canEdit}
    >
      {settingsError !== null ? (
        <TableErrorState error={settingsError} />
      ) : (
        <FirstPurchaseForm settings={settings} canEdit={canEdit} />
      )}
    </CouponsTable>
  );
}
