/**
 * The result of every API call and every service. Nothing in the data layer throws: a call ends as `ok: true`
 * with its data, or `ok: false` with an `ApiFailure` the caller must handle. Hooks turn a failure into a thrown
 * `ServiceError` (lib/errors), which React Query exposes as `error`.
 */

/** What went wrong, in words the UI can act on (lib/errors/messages.ts gives each one a customer message) */
declare type ApiErrorKind =
  | "validation" // 400 / 422: fieldErrors says which field
  | "unauthorized" // 401: not signed in, or the session ended
  | "forbidden" // 403
  | "not_found" // 404
  | "conflict" // 409: e.g. ACCOUNT_EXISTS, an order that can't be cancelled
  | "rate_limited" // 429: retryAfter says when
  | "unavailable" // 502 / 503 / 504: a provider, the SMS service or the store is down
  | "server" // any other 5xx
  | "timeout" // the API took too long
  | "network" // the API could not be reached
  | "unknown";

/** Machine-readable codes the API sends in `error.details.code` */
declare type ApiErrorCode = "ACCOUNT_EXISTS" | "REFRESH_RACE" | (string & {});

declare type ApiFailure = {
  ok: false;
  status: number;
  kind: ApiErrorKind;
  /** The API's own message (English). Show `errorMessage(error, locale)` to customers instead. */
  message: string;
  code?: ApiErrorCode;
  /** Field → messages, from the API (400) or from the service's own validation */
  fieldErrors?: Record<string, string[]>;
  /** Seconds until a rate-limited request may be retried */
  retryAfter?: number;
};

declare type ApiSuccess<T> = { ok: true; status: number; data: T };

declare type ApiResult<T> = ApiSuccess<T> | ApiFailure;

/** What a server action returns to the browser (no status on success: the client only needs the data) */
declare type ServiceResult<T> = { ok: true; data: T } | ApiFailure;

declare type PaginationMeta = { page: number; limit: number; total: number; totalPages: number };

declare type Paginated<T> = { data: T[]; meta: PaginationMeta };

/** Decimal amounts come as strings ("55", "1389.50") so nothing is lost; convert with Number() to display */
declare type DecimalString = string;

/** ISO 8601 date-time string, as JSON carries dates */
declare type IsoDate = string;

declare type Locale = "ar" | "en";
