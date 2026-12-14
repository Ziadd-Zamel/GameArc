import { ServiceError } from "@/lib/errors/service-error";

/**
 * For Server Components: runs an api read and returns `[data, null]` or `[null, ServiceError]`, so a page renders
 * its error state instead of crashing.
 *
 *   const [home, error] = await catchError(() => getStoreHome(zone));
 *   if (error) return <ErrorState error={error} />;   // or: if (error?.is("not_found")) notFound();
 */
export default async function catchError<T>(
  call: () => Promise<ApiResult<T>>,
): Promise<[T, null] | [null, ServiceError]> {
  try {
    const res = await call();
    return res.ok ? [res.data, null] : [null, new ServiceError(res)];
  } catch (error) {
    console.error("[catchError] unexpected error", error);
    return [null, new ServiceError({ ok: false, status: 500, kind: "server", message: "Unexpected error" })];
  }
}
