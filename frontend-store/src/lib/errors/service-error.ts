/**
 * The error hooks throw (React Query's `error`). It carries everything from the `ApiFailure`, so the UI can branch
 * on `kind` / `code`, show `fieldErrors` under inputs and wait `retryAfter` seconds. Show customers
 * `errorMessage(error, locale)`, never `error.message` (the API's English text).
 */
export class ServiceError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  readonly code?: ApiErrorCode;
  readonly fieldErrors?: Record<string, string[]>;
  readonly retryAfter?: number;

  constructor(f: ApiFailure) {
    super(f.message);
    this.name = "ServiceError";
    this.status = f.status;
    this.kind = f.kind;
    this.code = f.code;
    this.fieldErrors = f.fieldErrors;
    this.retryAfter = f.retryAfter;
  }

  is(kind: ApiErrorKind) {
    return this.kind === kind;
  }
}

export const isServiceError = (error: unknown): error is ServiceError => error instanceof ServiceError;

/** The data of a successful result, or a thrown ServiceError */
export function unwrap<T>(result: ServiceResult<T> | ApiResult<T>): T {
  if (!result.ok) throw new ServiceError(result);
  return result.data;
}

/** Errors worth retrying on their own: the network, timeouts, a briefly unavailable service */
export function isTransient(error: unknown) {
  return (
    isServiceError(error) &&
    (error.kind === "network" || error.kind === "timeout" || error.kind === "unavailable")
  );
}
