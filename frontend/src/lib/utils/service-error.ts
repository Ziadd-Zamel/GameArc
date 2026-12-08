/**
 * A failed service call. Its message is the backend's own error message, so a hook's onError can do
 * `toast.error(error.message)`. It also keeps the HTTP status and the field errors.
 */
export class ServiceError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(failure: ApiFailure) {
    super(failure.message);
    this.name = "ServiceError";
    this.status = failure.status;
    this.fieldErrors = failure.fieldErrors;
  }
}

/** Returns a service's data, or throws a ServiceError with the backend message. Use it in every mutationFn. */
export function unwrap<T>(result: ServiceResult<T>): T {
  if (!result.ok) throw new ServiceError(result);
  return result.data;
}
