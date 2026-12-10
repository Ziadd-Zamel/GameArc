/* Customers are users with role USER. */

declare type Customer = ApiUser;

/** The customers list filter in the URL (?status=). */
declare type CustomerStatus = "active" | "blocked";

declare type CustomerSummary = {
  /** Real orders (test orders not counted) */
  orders: number;
  statuses: Partial<Record<OrderStatus, number>>;
  testOrders: number;
  /** Paid orders, delivered or on their way, per currency, most first */
  spent: { currency: string; amount: number; orders: number }[];
  refunded: { currency: string; amount: number }[];
  firstOrderAt: string | null;
  lastOrderAt: string | null;
};
