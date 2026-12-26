"use client";

import { useState } from "react";
import { newIdempotencyKey } from "@/lib/utils/idempotency";

/**
 * One idempotency key per purchase attempt. Sending again (double click, lost answer, retry after a network error)
 * reuses it, so the API returns the order it already made. Call `next()` when the customer changes what they buy
 * (package, quantity, fields) or after an order was placed.
 */
export function usePurchaseAttempt() {
  const [key, setKey] = useState(newIdempotencyKey);
  return { key, next: () => setKey(newIdempotencyKey()) };
}

/** Sends the browser to the payment page (Cashly or Just2Pay). Only for URLs the API gave us, and only https ones (never javascript: or http:) */
export function goToPayment(url: string | null | undefined) {
  if (!url) return;
  try {
    if (new URL(url).protocol === "https:") window.location.assign(url);
  } catch {
    // Not a valid address: stay on the page
  }
}
