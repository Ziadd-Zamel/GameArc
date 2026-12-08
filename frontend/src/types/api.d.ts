/* Global types for talking to the GameArc API. Declared globally (like Acwady's lib/types), so no import is needed. */

declare type ApiSuccess<T> = { ok: true; status: number; data: T };

declare type ApiFailure = {
  ok: false;
  /** HTTP status from the API, or 0 when the API could not be reached. */
  status: number;
  /** The API's own message (English). The UI translates by status instead of showing it raw. */
  message: string;
  /** Field errors from the API's validation (400), keyed by field name. */
  fieldErrors?: Record<string, string[]>;
};

/** What `api.get/post/...` resolve to. They never throw. */
declare type ApiResult<T> = ApiSuccess<T> | ApiFailure;

/** What every service (server action) returns to the client: plain data that crosses the network as-is. */
declare type ServiceResult<T> = { ok: true; data: T } | ApiFailure;

/** List endpoints answer `{ data, meta }`. */
declare type Paginated<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};
