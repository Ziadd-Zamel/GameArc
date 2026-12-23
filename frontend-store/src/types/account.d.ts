/** Customers, sessions and orders (backend auth, users, orders, checkout and payments modules). */

declare type OrderStatus =
  "PENDING_PAYMENT" | "PAID" | "PROCESSING" | "COMPLETED" | "FAILED" | "REFUNDED" | "CANCELED";

declare type CustomerZone = StoreZone & { isActive: boolean };

/** The signed-in customer, as the API returns them (never a password or token) */
declare type Customer = {
  id: string;
  email: string;
  phone: string | null;
  name: string | null;
  role: "USER" | "ADMIN";
  isPhoneVerified: boolean;
  isActive: boolean;
  emailVerifiedAt: IsoDate | null;
  /** Only on auth answers (login, register, verify, recover) */
  emailVerified?: boolean;
  avatarId: string | null;
  zone: CustomerZone | null;
  createdAt: IsoDate;
  updatedAt: IsoDate;
};

/** Tokens stay on the server: services put them in cookies and return only the customer */
declare type AuthTokens = { accessToken: string; refreshToken: string };

declare type AuthAnswer = AuthTokens & { user: Customer };

/** Sign-up step 1. otpRequired false: no SMS was sent, register straight away */
/** Step 1 of sign-up: a code went to the email (always) and, when the SMS code is on, to the phone */
declare type RegisterOtpSent = { email: string; emailCode: EmailCodeSent } & (
  | { phone: string; otpRequired: false }
  | { phone: string; otpRequired: true; expiresInSeconds: number; resendInSeconds: number }
);

/** An emailed 6-digit code was sent */
declare type EmailCodeSent = { expiresInSeconds: number; resendInSeconds: number };

/** What the customer typed at checkout, by field kind */
declare type CheckoutFieldValues = Partial<Record<CheckoutFieldKind, string>>;

declare type CustomerOrder = {
  id: string;
  number: number;
  status: OrderStatus;
  kind: ProductKind;
  /** The supplier signs in to the game account to deliver it */
  loginTopup: boolean;
  productId: string | null;
  productName: string;
  packageName: string;
  regionCode: string | null;
  quantity: number;
  unitPrice: DecimalString;
  totalPrice: DecimalString;
  currency: string;
  fields: CheckoutFieldValues;
  playerName: string | null;
  /** Gift card codes, once delivered, only to the owner. Secrets: never log or cache them */
  codes: string[];
  isTest: boolean;
  createdAt: IsoDate;
  paidAt: IsoDate | null;
  completedAt: IsoDate | null;
  /** Where to pay, while the order waits for payment */
  paymentUrl: string | null;
  paymentAmount: DecimalString | null;
  /** Its last payment was refused, cancelled or ran out */
  paymentFailed: boolean;
};

/** One of my orders (GET /orders/me, /orders/me/:id) */
declare type MyOrder = CustomerOrder & {
  productImageUrl: string | null;
  packageId: string | null;
  /** null when the product is no longer on the store */
  productSlug: string | null;
};

/** The payment page for an order. READY: go to paymentUrl. PAID: test mode. UNAVAILABLE: retry with payOrder */
declare type PaymentState = {
  status: "READY" | "PAID" | "UNAVAILABLE";
  paymentUrl: string | null;
  amount: DecimalString | null;
  retryPath: string | null;
};

/** New-customer checkout: the account is made and signed in, the order placed */
declare type CheckoutAnswer = AuthAnswer & { order: CustomerOrder; payment: PaymentState };

/** valid null: couldn't check; the order still goes through. supported false: this game has no check at all */
declare type PlayerCheck = {
  valid: boolean | null;
  playerName: string | null;
  message: string | null;
  supported: boolean;
};

/** listId null and no servers: the customer types the server themselves */
declare type ServerList = { listId: string | null; servers: { label: string; value: string }[] };

declare type PayLink = { paymentUrl: string | null; amount: DecimalString | null };
