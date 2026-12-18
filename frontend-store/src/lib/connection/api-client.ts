import "server-only";

import { headers as requestHeaders } from "next/headers";
import { getLocale } from "next-intl/server";

import { getAccessToken } from "@/lib/auth/session";
import { clientIpHeaders } from "@/lib/connection/client-ip";
import { apiBaseUrl, DEFAULT_TIMEOUT_MS } from "@/lib/connection/config";
import { logRequest, logResponse } from "@/lib/connection/api-logger";
import { failure, fromApiError } from "@/lib/errors/failure";

/**
 * The one way the store talks to the GameArc API. Server-only: the API URL and the customer's tokens never reach
 * the browser. Every call resolves to an `ApiResult` and never throws.
 *
 *   const res = await api.get<StoreHome>("/store/home", { query: { zone }, next: { revalidate: 60 } });
 *   if (!res.ok) ...; else res.data
 *
 * Public reads are the default (`auth: false`). Customer calls pass `auth: "required"` (fails with 401 at once
 * when there is no session) or `auth: "optional"` (sends the token if there is one).
 */

type QueryValue = string | number | boolean | null | undefined;

export type RequestOptions = {
  /** Appended as a query string; null, undefined and "" are skipped, arrays repeat the key */
  query?: Record<string, QueryValue | QueryValue[]>;
  /** Sent as JSON */
  json?: unknown;
  body?: BodyInit;
  auth?: false | "optional" | "required";
  /** Use this token instead of the session cookie (e.g. right after a refresh, before the cookie is read back) */
  token?: string;
  headers?: HeadersInit;
  /** Reads without `next` are "no-store" (customer data must be fresh) */
  cache?: RequestCache;
  /** Next's data cache for public reads: { revalidate, tags } */
  next?: NextFetchRequestConfig;
  timeoutMs?: number;
};

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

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

async function request<T>(
  method: Method,
  endpoint: string,
  opts: RequestOptions = {},
): Promise<ApiResult<T>> {
  const { query, json, body, auth = false, cache, next, timeoutMs = DEFAULT_TIMEOUT_MS } = opts;

  const headers = new Headers(opts.headers);
  headers.set("Accept", "application/json");
  // The API answers in the page's language (one `name`, not nameEn/nameAr)
  if (!headers.has("Accept-Language")) headers.set("Accept-Language", await getLocale().catch(() => "ar"));

  // The shopper's IP for the API's rate limits. Not on cached public reads: those are shared by every shopper and
  // reading the request there would make cached pages dynamic. They carry only the store's key (a server setting, so
  // pages stay cached): the API then knows they are the store's own reads and keeps them out of the per-IP limit
  if (!(method === "GET" && next)) {
    for (const [name, value] of Object.entries(clientIpHeaders(await requestHeaders())))
      headers.set(name, value);
  } else if (!auth && process.env.STORE_SERVER_KEY) {
    headers.set("X-Store-Key", process.env.STORE_SERVER_KEY);
  }

  if (auth) {
    const token = opts.token ?? (await getAccessToken());
    if (token) headers.set("Authorization", `Bearer ${token}`);
    else if (auth === "required") return failure(401, "Not signed in");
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
      // A cache rule only applies to public reads; signed-in calls and writes always go to the API
      ...(method === "GET" && next && !headers.has("Authorization")
        ? { next }
        : { cache: cache ?? "no-store" }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    logResponse(method, path, 0, startedAt, { error: timedOut ? "timeout" : String(error) });
    return timedOut
      ? failure(0, "The API took too long to answer", { kind: "timeout" })
      : failure(0, "Can't reach the API", { kind: "network" });
  }

  if (response.status === 204) {
    logResponse(method, path, 204, startedAt);
    return { ok: true, status: 204, data: undefined as T };
  }

  const payload: unknown = await response.json().catch(() => null);
  logResponse(method, path, response.status, startedAt, payload);

  if (!response.ok) return fromApiError(response.status, payload, response.headers);
  if (payload === null) return failure(response.status, "The API answered with no data", { kind: "server" });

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
