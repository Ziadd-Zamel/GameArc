declare type OrderStatus =
  "PENDING_PAYMENT" | "PAID" | "PROCESSING" | "COMPLETED" | "FAILED" | "REFUNDED" | "CANCELED";

declare type OrderAttemptStatus = "PROCESSING" | "COMPLETED" | "FAILED" | "REJECTED" | "UNKNOWN";

declare type OrderFieldKind =
  "PLAYER_ID" | "SERVER_ID" | "USERNAME" | "EMAIL" | "PHONE" | "PASSWORD" | "STEAM_INVITE" | "STEAM_COUNTRY";

/** A row of the orders list */
declare type OrderListItem = {
  id: string;
  number: number;
  status: OrderStatus;
  kind: ProductKind;
  /** A Steam gift waits for the customer: to accept it, or to send a new invite link */
  waitingFor: "ACCEPT_GIFT" | "NEW_INVITE" | null;
  /** The provider signs in to the game account (email and password): takes up to an hour */
  loginTopup: boolean;
  productId: string | null;
  productNameEn: string;
  productNameAr: string;
  packageNameEn: string;
  packageNameAr: string;
  regionCode: string;
  quantity: number;
  /** 2 = a double: the account is topped up twice */
  deliverTimes: number;
  unitPrice: string;
  discountAmount: string;
  discountKind: "COUPON" | "FIRST_PURCHASE" | null;
  couponCode: string | null;
  totalPrice: string;
  currency: string;
  fields: Partial<Record<OrderFieldKind, string>>;
  playerName: string | null;
  isTest: boolean;
  createdAt: string;
  paidAt: string | null;
  completedAt: string | null;
  user: { id: string; email: string; name: string | null };
  costUsd: string | null;
  failureReason: string | null;
};

declare type OrdersPage = Paginated<OrderListItem> & {
  /** How many orders are in each status (all orders, not just this page) */
  counts: Partial<Record<OrderStatus, number>>;
};

declare type OrderAttempt = {
  id: string;
  provider: { id: string; name: string; slug: string };
  providerSku: string;
  itemName: string;
  /** How many of the item this one order asked for */
  quantity: number;
  transactionId: string;
  providerOrderId: string | null;
  status: OrderAttemptStatus;
  price: string | null;
  currency: string | null;
  error: string | null;
  checkedAt: string | null;
  createdAt: string;
};

declare type OrderDetails = Omit<OrderListItem, "user"> & {
  codes: string[];
  user: {
    id: string;
    email: string;
    name: string | null;
    phone: string | null;
  };
  zone: { id: string; code: string; nameEn: string; nameAr: string };
  packageId: string | null;
  paymentMethod: string | null;
  paymentRef: string | null;
  /** The Cashly payment page (e-wallet / InstaPay) */
  paymentInvoiceId: string | null;
  paymentUrl: string | null;
  /** The whole-pound amount the invoice asks for */
  paymentAmount: string | null;
  paymentCheckedAt: string | null;
  /** Why a payment could not be accepted, or that it was paid twice */
  paymentIssue: string | null;
  /** Its card payments (Just2Pay), newest first */
  payments: CardPayment[];
  adminNote: string | null;
  retriedAt: string | null;
  updatedAt: string;
  attempts: OrderAttempt[];
  productImageUrl: string | null;
  /** What the providers charged, in the order's currency */
  cost: number | null;
  profitBasis: "CURRENT_RATE";
  profit: number | null;
  marginPct: number | null;
};
