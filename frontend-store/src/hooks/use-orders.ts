"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import type {
  CheckoutInput,
  MyOrdersInput,
  PayOrderInput,
  PlaceOrderInput,
  QuoteInput,
  ReviewInput,
  VerifyPlayerInput,
} from "@/lib/schemas/order.schema";
import { checkoutService } from "@/lib/services/checkout.service";
import {
  cancelOrderService,
  getMyOrderService,
  getMyOrdersService,
  getSavedAccountsService,
  getServersService,
  getSteamCountriesService,
  payOrderService,
  placeOrderService,
  quoteOrderService,
  removeSavedAccountService,
  reviewOrderService,
  sendSteamInviteService,
  verifyPlayerService,
} from "@/lib/services/order.service";
import { callAction } from "@/lib/utils/call-action";
import { goToPayment, usePurchaseAttempt } from "./use-purchase-attempt";

/** Buying, paying and following orders */

type RedirectOption = {
  /** Send the browser to Cashly as soon as there is a payment link (default true) */
  redirectToPayment?: boolean;
};

/** Checks a Player ID before buying. data.valid: true / false (show data.message) / null (can't be checked) */
export function useVerifyPlayer() {
  return useMutation({ mutationFn: (input: VerifyPlayerInput) => callAction(verifyPlayerService, input) });
}

/** Servers to pick from for a package; null packageId → nothing is fetched */
export function useServers(packageId: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.servers(packageId ?? ""),
    queryFn: () => callAction(getServersService, { packageId: packageId! }),
    enabled: !!packageId,
    staleTime: 10 * 60_000,
  });
}

/** The account countries a Steam game's edition can be sent to; null packageId → nothing is fetched */
export function useSteamCountries(packageId: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.steamCountries(packageId ?? ""),
    queryFn: () => callAction(getSteamCountriesService, { packageId: packageId! }),
    enabled: !!packageId,
    staleTime: 10 * 60_000,
  });
}

/**
 * New-customer checkout: makes the account, signs in, places the order and (by default) goes to Cashly.
 * error.code ACCOUNT_EXISTS → offer log in / recover, then usePlaceOrder. Pass everything but idempotencyKey:
 * the hook keeps one per attempt.
 */
export function useCheckout({ redirectToPayment = true }: RedirectOption = {}) {
  const qc = useQueryClient();
  const attempt = usePurchaseAttempt();
  const mutation = useMutation({
    mutationFn: (input: Omit<CheckoutInput, "idempotencyKey">) =>
      callAction(checkoutService, { ...input, idempotencyKey: attempt.key }),
    onSuccess: (res) => {
      qc.setQueryData(queryKeys.session, res.user);
      void qc.invalidateQueries({ queryKey: queryKeys.orders.all });
      if (redirectToPayment && res.payment.status === "READY") goToPayment(res.payment.paymentUrl);
    },
  });
  return { ...mutation, newAttempt: attempt.next };
}

/** A signed-in customer places an order and (by default) goes to Cashly. Not paid: usePayOrder with the same order */
export function usePlaceOrder({ redirectToPayment = true }: RedirectOption = {}) {
  const qc = useQueryClient();
  const attempt = usePurchaseAttempt();
  const mutation = useMutation({
    mutationFn: (input: Omit<PlaceOrderInput, "idempotencyKey">) =>
      callAction(placeOrderService, { ...input, idempotencyKey: attempt.key }),
    onSuccess: (order) => {
      void qc.invalidateQueries({ queryKey: queryKeys.orders.all });
      if (redirectToPayment) goToPayment(order.paymentUrl);
    },
  });
  return { ...mutation, newAttempt: attempt.next };
}

/** The payment link for an unpaid order, then (by default) its payment page */
export function usePayOrder({ redirectToPayment = true }: RedirectOption = {}) {
  return useMutation({
    mutationFn: (input: PayOrderInput) => callAction(payOrderService, input),
    onSuccess: (link) => {
      if (redirectToPayment) goToPayment(link.paymentUrl);
    },
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => callAction(cancelOrderService, { id }),
    onSuccess: (order) => {
      qc.setQueryData(queryKeys.orders.one(order.id), order);
      void qc.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}

/** A new Steam invite link for an order that waits for one */
export function useSendSteamInvite(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { inviteUrl: string; country?: string }) =>
      callAction(sendSteamInviteService, { id, ...input }),
    // Sent from another tab meanwhile: the order as it is now decides what the page shows
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.orders.all }),
  });
}

export function useMyOrders(query: MyOrdersInput = {}) {
  return useQuery({
    queryKey: queryKeys.orders.list(query),
    queryFn: () => callAction(getMyOrdersService, query),
    // Another filter or page: the shown orders stay until the new ones arrive
    placeholderData: keepPreviousData,
  });
}

/**
 * What an order would cost with its discount; null input → nothing is asked. Another code or account: the last
 * price stays (isPlaceholderData) until the new one arrives.
 */
export function useQuote(input: QuoteInput | null, userId: string | null) {
  return useQuery({
    queryKey: queryKeys.orders.quote(input ?? {}, userId),
    queryFn: () => callAction(quoteOrderService, input!),
    enabled: !!input,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });
}

/** The game accounts I topped up before in a product (signed in only) */
export function useSavedAccounts(productId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.orders.accounts(productId),
    queryFn: () => callAction(getSavedAccountsService, { productId }),
    enabled,
    staleTime: 5 * 60_000,
  });
}

export function useRemoveSavedAccount(productId: string) {
  const qc = useQueryClient();
  const queryKey = queryKeys.orders.accounts(productId);
  return useMutation({
    mutationFn: (key: string) => callAction(removeSavedAccountService, { productId, key }),
    onSuccess: (_, key) =>
      qc.setQueryData<SavedAccount[]>(queryKey, (list) => list?.filter((a) => a.key !== key)),
  });
}

export function useReviewOrder(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<ReviewInput, "id">) => callAction(reviewOrderService, { id, ...input }),
    onSuccess: (review) =>
      qc.setQueryData<MyOrder>(queryKeys.orders.one(id), (o) => o && { ...o, review, canReview: false }),
  });
}

/** Statuses that still change on their own: the order page keeps checking while one of these */
const MOVING: OrderStatus[] = ["PENDING_PAYMENT", "PAID", "PROCESSING"];

/**
 * One of my orders. With `poll` (the page Cashly sends the customer back to) it checks again every few seconds
 * until the order is completed, failed, refunded or cancelled. Gift codes appear in data.codes once delivered.
 */
export function useMyOrder(id: string | null | undefined, { poll = false, intervalMs = 5000 } = {}) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: queryKeys.orders.one(id ?? ""),
    queryFn: () => callAction(getMyOrderService, { id: id! }),
    enabled: !!id,
    staleTime: 0,
    // Opened from the list: that copy shows at once (the API sends the same order in both) while the fresh one loads
    placeholderData: () =>
      qc
        .getQueriesData<Paginated<MyOrder>>({ queryKey: ["orders", "list"] })
        .flatMap(([, list]) => list?.data ?? [])
        .find((o) => o.id === id),
    refetchInterval: (query) => {
      const order = query.state.data;
      if (!poll || !order || !MOVING.includes(order.status)) return false;
      // Waiting for the customer can take days
      return order.waitingFor ? intervalMs * 3 : intervalMs;
    },
  });
}
