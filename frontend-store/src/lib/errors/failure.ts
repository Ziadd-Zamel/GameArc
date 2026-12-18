/**
 * Builds every `ApiFailure` in the app, so a failure always has a kind, a status and a message, whether it came
 * from the API, the network, a timeout or the store's own validation. Safe on the server and in the browser.
 */

export function kindOf(status: number): ApiErrorKind {
  if (status === 0) return "network";
  if (status === 400 || status === 422) return "validation";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 408) return "timeout";
  if (status === 409) return "conflict";
  if (status === 429) return "rate_limited";
  if (status === 502 || status === 503 || status === 504) return "unavailable";
  if (status >= 500) return "server";
  return "unknown";
}

export function failure(
  status: number,
  message: string,
  extra: Partial<Pick<ApiFailure, "kind" | "code" | "fieldErrors" | "retryAfter">> = {},
): ApiFailure {
  return {
    ok: false,
    status,
    kind: extra.kind ?? kindOf(status),
    message,
    ...(extra.code ? { code: extra.code } : {}),
    ...(extra.fieldErrors ? { fieldErrors: extra.fieldErrors } : {}),
    ...(extra.retryAfter !== undefined ? { retryAfter: extra.retryAfter } : {}),
  };
}

const asFieldErrors = (value: unknown): Record<string, string[]> | undefined => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const out: Record<string, string[]> = {};
  for (const [key, raw] of Object.entries(value)) {
    if (key === "code") continue;
    const list = (Array.isArray(raw) ? raw : [raw]).filter((m): m is string => typeof m === "string");
    if (list.length) out[key] = list;
  }
  return Object.keys(out).length ? out : undefined;
};

/**
 * Seconds until retry, from `Retry-After` or the draft-7 `RateLimit` header ("limit=5, remaining=0, reset=42").
 * The RateLimit header's reset counts only when that limit is used up (remaining=0): a 429 from another rule (for
 * example one code per email a minute) still carries the route's header, whose reset is the end of an unrelated window.
 */
export function retryAfterOf(headers: Headers): number | undefined {
  const retry = headers.get("retry-after");
  if (retry && /^\d+$/.test(retry)) return Number(retry);
  const rateLimit = headers.get("ratelimit") ?? "";
  const reset = /reset=(\d+)/.exec(rateLimit)?.[1];
  const remaining = /remaining=(\d+)/.exec(rateLimit)?.[1];
  return reset && remaining === "0" ? Number(reset) : undefined;
}

/**
 * The API answers errors as `{ error: { message, details } }`. On a 400, details are field errors (Zod);
 * otherwise details may carry a machine code (`{ code: "ACCOUNT_EXISTS" }`).
 */
export function fromApiError(status: number, payload: unknown, headers?: Headers): ApiFailure {
  const error = (payload as { error?: { message?: unknown; details?: unknown } } | null)?.error;
  const message = typeof error?.message === "string" ? error.message : `Request failed (${status})`;
  const details = error?.details as Record<string, unknown> | undefined;
  const code = typeof details?.code === "string" ? (details.code as ApiErrorCode) : undefined;
  return failure(status, message, {
    code,
    fieldErrors: status === 400 ? asFieldErrors(details) : undefined,
    retryAfter: status === 429 && headers ? retryAfterOf(headers) : undefined,
  });
}

/** The first message for a field, for showing under an input */
export function fieldError(
  error: { fieldErrors?: Record<string, string[]> } | null | undefined,
  field: string,
) {
  return error?.fieldErrors?.[field]?.[0];
}
