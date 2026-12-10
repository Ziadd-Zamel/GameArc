import "server-only";

import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { DASHBOARD_LOGIN_PATH } from "@/config/routes";

/**
 * Runs an API read and returns `[data, null]` or `[null, errorMessage]`, like Acwady's catchError.
 * Use it in `_components/<x>-page.tsx` and render TableErrorState / PageErrorState on error.
 * A 401 (session over) goes straight to login instead of showing an error.
 *
 *   const [bundles, error] = await catchError(() => getBundles({ page }));
 *   if (error) return <TableErrorState error={error} />;
 */
export default async function catchError<T>(
  callback: () => Promise<ApiResult<T>>,
): Promise<[T, null] | [null, string]> {
  const result = await callback();
  if (result.ok) return [result.data, null];

  if (result.status === 401)
    redirect(`/${await getLocale()}${DASHBOARD_LOGIN_PATH}?expired=1`);
  return [null, result.message];
}
