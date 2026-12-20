import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { emailField, phoneField, searchField } from '../../utils/validators';

const text = z.string().trim().min(1).max(64);

/** What the customer typed at checkout, by checkout field kind (the product says which it needs) */
export const checkoutFields = z
  .object({
    PLAYER_ID: text.regex(/^[\w.\-:#@ ]+$/, 'Player ID has characters that are not allowed'),
    SERVER_ID: text,
    USERNAME: text,
    EMAIL: emailField,
    PHONE: phoneField,
  })
  .partial()
  .strict();
export type CheckoutFields = z.infer<typeof checkoutFields>;

export const placeOrderBody = z
  .object({
    packageId: z.string().uuid(),
    quantity: z.number().int().min(1).max(100).default(1),
    fields: checkoutFields.default({}),
    /** The `listId` from GET /orders/servers when the server was picked from that list */
    serverListId: z.string().uuid().optional(),
    /** The store's country, used only when the account has none yet (it is then saved on the account) */
    zoneId: z.string().uuid().optional(),
  })
  .strict();
export type PlaceOrderBody = z.infer<typeof placeOrderBody>;

/** Optional on POST /orders: a retried request (double click, lost answer) returns the order it already made */
export const optionalIdempotencyKey = z.string().trim().uuid('Idempotency-Key must be a UUID').optional();

/** Staff placing an order from the dashboard: for their own account, in the country they pick */
export const adminPlaceOrderBody = placeOrderBody.extend({ zoneId: z.string().uuid() }).strict();

export const verifyPlayerBody = z
  .object({
    packageId: z.string().uuid(),
    fields: checkoutFields,
    serverListId: z.string().uuid().optional(),
  })
  .strict();
export type VerifyPlayerBody = z.infer<typeof verifyPlayerBody>;

export const serversQuery = z.object({ packageId: z.string().uuid() });

const statuses = [
  'PENDING_PAYMENT',
  'PAID',
  'PROCESSING',
  'COMPLETED',
  'FAILED',
  'REFUNDED',
  'CANCELED',
] as const;

export const myOrdersQuery = paginationQuery.extend({ status: z.enum(statuses).optional() });
export type MyOrdersQuery = z.infer<typeof myOrdersQuery>;

export const listOrdersQuery = paginationQuery.extend({
  status: z.enum(statuses).optional(),
  /** Order number (#100023 or 100023), customer email or name */
  search: searchField.optional(),
  userId: z.string().uuid().optional(),
  isTest: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});
export type ListOrdersQuery = z.infer<typeof listOrdersQuery>;

export const markPaidBody = z
  .object({
    paymentMethod: z.string().trim().min(1).max(50).default('MANUAL'),
    paymentRef: z.string().trim().min(1).max(255).optional(),
  })
  .strict();
export type MarkPaidBody = z.infer<typeof markPaidBody>;

export const noteBody = z.object({ note: z.string().trim().max(1000) }).strict();

export const reasonBody = z.object({ reason: z.string().trim().max(500).optional() }).strict();

export const attemptParams = z.object({ id: z.string().uuid(), attemptId: z.string().uuid() });
