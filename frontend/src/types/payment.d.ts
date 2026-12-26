/** One Just2Pay card page of an order, and how it ended */
declare type CardPaymentStatus = "CREATING" | "OPEN" | "PROCESSING" | "PAID" | "FAILED" | "EXPIRED";

declare type CardPayment = {
  id: string;
  provider: "CASHLY" | "JUST2PAY";
  status: CardPaymentStatus;
  merchantReference: string;
  sessionId: string | null;
  paymentId: string | null;
  amount: string;
  currency: string;
  /** Why it failed, in Just2Pay's own code */
  reason: string | null;
  /** Why its answer could not be accepted */
  issue: string | null;
  sandbox: boolean;
  expiresAt: string | null;
  checkedAt: string | null;
  createdAt: string;
};

declare type CardPaymentRow = CardPayment & { order: { id: string; number: number; status: OrderStatus } };

declare type PayWith = "CARD" | "WALLET" | "INSTAPAY";

/** Whether each provider is set up. The API never sends a key */
declare type PaymentProviders = {
  cashly: { configured: boolean; enabled: boolean; sandbox: boolean };
  just2pay: {
    configured: boolean;
    /** The dashboard's own switch */
    enabled: boolean;
    sandbox: boolean;
    /** What the store offers through it now */
    accepts: PayWith[];
    webhookUrl: string;
    lastPingAt: string | null;
    lastPaymentEventAt: string | null;
    /** Events saved but not followed yet */
    waitingEvents: number;
    /** Payments not finished yet */
    open: number;
    /** Payments of the last 30 days that need a look */
    issues: number;
  };
};
