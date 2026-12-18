import { failure } from "@/lib/errors/failure";
import { ServiceError, unwrap } from "@/lib/errors/service-error";

/**
 * Runs a server action from the browser and returns its data, or throws a `ServiceError` (React Query's `error`).
 * A request that never reached the server (offline, the deploy restarted) becomes a "network" error instead of
 * an unknown crash. Session renewal happens on the server (storeAction), so no retry is needed here.
 */
export async function callAction<I, T>(
  action: (input: I) => Promise<ServiceResult<T>>,
  input: I,
): Promise<T> {
  let result: ServiceResult<T>;
  try {
    result = await action(input);
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    // Next's redirect()/notFound() are thrown on purpose: let them through
    if (error instanceof Error && /NEXT_(REDIRECT|NOT_FOUND)/.test(error.message)) throw error;
    throw new ServiceError(failure(0, "The request didn't reach the server", { kind: "network" }));
  }
  return unwrap(result);
}
