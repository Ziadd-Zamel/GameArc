import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { trackingContext } from '../analytics/analytics.schema';
import { isSteamCountry } from '../providers/adapters/steam-countries';
import { emailField, phoneField, searchField } from '../../utils/validators';

/** Typed in any case, spaces ignored */
export const couponCodeField = z
  .string()
  .trim()
  .max(40)
  .transform((v) => v.replace(/\s+/g, '').toUpperCase())
  .refine((v) => /^[A-Z0-9_-]{3,30}$/.test(v), 'A code has 3 to 30 letters, numbers, - or _');

const text = z.string().trim().min(1).max(64);

/** Steam's quick invite link. A profile link can't receive a gift, so it is refused here, before paying */
export const steamInviteField = z
  .string()
  .trim()
  .max(120)
  .transform((v) => v.replace(/^(?:https?:\/\/)?s\.team\//i, 'https://s.team/').replace(/\/+$/, ''))
  .refine((v) => /^https:\/\/s\.team\/p\/[a-z]{1,5}-[a-z]{1,5}\/[A-Z0-9]{6,12}$/i.test(v), {
    message: 'Send the full Steam quick invite link: https://s.team/p/abcd-efgh/ABCDEFGH',
  });
/** The country of the customer's Steam account */
const steamCountryField = z
  .string()
  .trim()
  .toUpperCase()
  .refine(isSteamCountry, 'Steam gifts are not sent to this country');
export const steamInviteBody = z
  .object({ inviteUrl: steamInviteField, country: steamCountryField.optional() })
  .strict();

/** What the customer typed at checkout, by checkout field kind (the product says which it needs) */
export const checkoutFields = z
  .object({
    PLAYER_ID: text.regex(/^[\w.\-:#@ ]+$/, 'Player ID has characters that are not allowed'),
    SERVER_ID: text,
    USERNAME: text,
    EMAIL: emailField,
    PHONE: phoneField,
    STEAM_INVITE: steamInviteField,
    /** Steam games only; Egypt when left out */
    STEAM_COUNTRY: steamCountryField,
    /** A game account password (login top-ups): kept as typed, never trimmed */
    PASSWORD: z.string().min(1).max(128),
  })
  .partial()
  .strict();
export type CheckoutFields = z.infer<typeof checkoutFields>;

/** CASHLY: e-wallets and InstaPay. JUST2PAY: cards. Only those GET /settings/public lists work */
const paymentProviderField = z.enum(['CASHLY', 'JUST2PAY']);
/** POST /orders/me/{id}/pay: without one, the provider chosen last */
export const payBody = z.object({ paymentProvider: paymentProviderField.optional() }).strict();

export const placeOrderBody = z
  .object({
    packageId: z.string().uuid(),
    quantity: z.number().int().min(1).max(100).default(1),
    fields: checkoutFields.default({}),
    /** The `listId` from GET /orders/servers when the server was picked from that list */
    serverListId: z.string().uuid().optional(),
    /** A discount code. One that doesn't work refuses the order (409 COUPON_…) */
    couponCode: couponCodeField.optional(),
    /** The total the customer saw: the order is refused (409 PRICE_CHANGED) when it would now cost more */
    expectedTotal: z.number().min(0).max(100_000_000).optional(),
    /** The store's country, used only when the account has none yet (it is then saved on the account) */
    zoneId: z.string().uuid().optional(),
    /** The visit that placed it (ad click ids, anonymous visitor ids): see docs/ANALYTICS_AND_TRACKING.md */
    // A bad value is dropped, never a reason to refuse an order
    tracking: trackingContext.optional().catch(undefined),
    paymentProvider: paymentProviderField.optional(),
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
    // A player check never needs the account password
    fields: checkoutFields.omit({ PASSWORD: true }),
    serverListId: z.string().uuid().optional(),
  })
  .strict();
export type VerifyPlayerBody = z.infer<typeof verifyPlayerBody>;

/** The price of an order before it is placed */
export const quoteBody = z
  .object({
    packageId: z.string().uuid(),
    quantity: z.number().int().min(1).max(100).default(1),
    /** The game account, when known: a player who bought before gets no first-purchase discount */
    fields: checkoutFields.omit({ PASSWORD: true }).default({}),
    couponCode: z.string().trim().min(1).max(40).optional(),
    /** The caller's unpaid order this one will replace (cancelled first): what it holds is free again */
    replacesOrderId: z.string().uuid().optional(),
  })
  .strict();
export type QuoteBody = z.infer<typeof quoteBody>;

export const savedAccountsQuery = z.object({ productId: z.string().uuid() });
export const removeSavedAccountBody = z
  .object({ productId: z.string().uuid(), key: z.string().min(1).max(254) })
  .strict();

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
