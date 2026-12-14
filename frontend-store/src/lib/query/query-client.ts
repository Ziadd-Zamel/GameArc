import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { isServiceError, isTransient } from "@/lib/errors/service-error";
import { queryKeys } from "./keys";

/**
 * React Query defaults for the store:
 * - Reads retry twice, only for transient trouble (network, timeout, a briefly unavailable service), with backoff.
 *   A 4xx is final: retrying a 404 or a validation error only delays the error state.
 * - Mutations never retry on their own: buying twice must be impossible (orders also carry idempotency keys).
 * - Any 401 means the session is over: the cached customer becomes "signed out" everywhere at once.
 */
export function makeQueryClient() {
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: (error) => signedOutOn(error) }),
    mutationCache: new MutationCache({ onError: (error) => signedOutOn(error) }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (count, error) => count < 2 && isTransient(error),
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
      },
      mutations: { retry: false },
    },
  });

  function signedOutOn(error: unknown) {
    if (!isServiceError(error) || error.kind !== "unauthorized") return;
    client.setQueryData(queryKeys.session, null);
    client.removeQueries({ queryKey: queryKeys.orders.all });
  }

  return client;
}
