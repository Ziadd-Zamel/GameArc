import "server-only";

import { headers as requestHeaders } from "next/headers";

import { getSessionToken } from "@/lib/auth/session";
import { logRequest, logResponse } from "@/lib/connection/api-logger";
import { clientIpHeaders } from "@/lib/connection/client-ip";
import { apiBaseUrl } from "@/lib/connection/config";

/**
 * The one way the dashboard talks to the GameArc API. Server-only: the API URL and tokens never
 * reach the browser. Every call resolves to an `ApiResult` and never throws, so callers handle
 * failure explicitly.
 *
 *   const res = await api.get<Paginated<ApiUser>>("/users", { query: { page: 1 } });
 *   if (!res.ok) ...; else res.data
 */

type QueryValue = string | number | boolean | null | undefined;

export type RequestOptions = {
  /** Appended as a query string; null, undefined and "" are skipped, arrays repeat the key. */
  query?: Record<string, QueryValue | QueryValue[]>;
  /** Sent as JSON. Use `body` instead for FormData (file uploads). */
  json?: unknown;
  body?: BodyInit;
  /** Send the session's access token (default true). Set false for public endpoints like login. */
  auth?: boolean;
  /** Use this token instead of the session's (e.g. right after login, before the cookie exists). */
  token?: string;
  headers?: HeadersInit;
  /** Defaults to "no-store": admin data is per-user and must be fresh. */
  cache?: RequestCache;
  next?: NextFetchRequestConfig;
  /** Abort after this long (default 15s), so a hung API does not hang the page. */
  timeoutMs?: number;
};

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const DEFAULT_TIMEOUT_MS = 15_000;

function buildUrl(endpoint: string, query?: RequestOptions["query"]) {
  const url = new URL(`${apiBaseUrl()}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`);
  for (const [key, raw] of Object.entries(query ?? {})) {
    for (const value of Array.isArray(raw) ? raw : [raw]) {
      if (value === null || value === undefined || value === "") continue;
      url.searchParams.append(key, String(value));
    }
  }
  return url;
}

function failure(status: number, message: string, fieldErrors?: ApiFailure["fieldErrors"]): ApiFailure {
  return {
    ok: false,
    status,
    message,
    ...(fieldErrors ? { fieldErrors } : {}),
  };
}

/** The API answers errors as `{ error: { message, details } }`; details are field errors on 400. */
function parseError(status: number, payload: unknown): ApiFailure {
  const error = (payload as { error?: { message?: unknown; details?: unknown } } | null)?.error;
  const message = typeof error?.message === "string" ? error.message : `Request failed (${status})`;
  const details = error?.details;
  const fieldErrors =
    status === 400 && details && typeof details === "object" && !Array.isArray(details)
      ? (details as Record<string, string[]>)
      : undefined;
  return failure(status, message, fieldErrors);
}

async function request<T>(
  method: Method,
  endpoint: string,
  opts: RequestOptions = {},
): Promise<ApiResult<T>> {
  const {
    query,
    json,
    body,
    auth = true,
    token: tokenOpt,
    cache,
    next,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = opts;

  const headers = new Headers(opts.headers);
  headers.set("Accept", "application/json");
  for (const [name, value] of Object.entries(clientIpHeaders(await requestHeaders())))
    headers.set(name, value);

  if (auth) {
    const token = tokenOpt ?? (await getSessionToken())?.accessToken;
    if (!token) return failure(401, "Not signed in");
    headers.set("Authorization", `Bearer ${token}`);
  }

  let payloadBody: BodyInit | undefined = body;
  if (json !== undefined) {
    payloadBody = JSON.stringify(json);
    headers.set("Content-Type", "application/json");
  }

  const url = buildUrl(endpoint, query);
  const path = `${url.pathname}${url.search}`;
  const startedAt = performance.now();
  logRequest(method, path, json ?? body);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: payloadBody,
      // A cache rule only applies to reads; writes always go to the API
      ...(method === "GET" && next ? { next } : { cache: cache ?? "no-store" }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    const message = timedOut
      ? "The server took too long to answer. Try again."
      : "Can't reach the server. Try again.";
    logResponse(method, path, 0, startedAt, {
      error: timedOut ? "timeout" : String(error),
    });
    return failure(0, message);
  }

  if (response.status === 204) {
    logResponse(method, path, 204, startedAt, undefined);
    return { ok: true, status: 204, data: undefined as T };
  }

  const payload: unknown = await response.json().catch(() => null);
  logResponse(method, path, response.status, startedAt, payload);

  if (!response.ok) return parseError(response.status, payload);

  return { ok: true, status: response.status, data: payload as T };
}

export const api = {
  get: <T>(endpoint: string, opts?: Omit<RequestOptions, "json" | "body">) =>
    request<T>("GET", endpoint, opts),
  post: <T = void>(endpoint: string, opts?: RequestOptions) => request<T>("POST", endpoint, opts),
  put: <T = void>(endpoint: string, opts?: RequestOptions) => request<T>("PUT", endpoint, opts),
  patch: <T = void>(endpoint: string, opts?: RequestOptions) => request<T>("PATCH", endpoint, opts),
  delete: <T = void>(endpoint: string, opts?: RequestOptions) => request<T>("DELETE", endpoint, opts),
};
