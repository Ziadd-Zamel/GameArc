/** Kept apart from the badge (a client file) so the server page can read it */
export const ORDER_STATUS_VALUES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
  "CANCELED",
];
