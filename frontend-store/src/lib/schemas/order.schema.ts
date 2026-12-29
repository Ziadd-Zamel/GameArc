import { z } from "zod";
import { STEAM_INVITE } from "@/lib/utils/steam-invite";
import { registerFields } from "./auth.schema";
import { emailField, localeField, pageQuery, sixDigitCode, uuidField } from "./shared.schema";

/** Mirrors backend/src/modules/orders/orders.schema.ts and checkout/checkout.schema.ts */

const text = z.string().trim().min(1).max(64);

/** What the customer typed at checkout, by field kind (the product's checkoutFields say which it needs) */
export const checkoutFieldsSchema = z
  .object({
    PLAYER_ID: text.regex(/^[\w.\-:#@ ]+$/, "Player ID has characters that are not allowed"),
    SERVER_ID: text,
    USERNAME: text,
    EMAIL: emailField,
    PHONE: z
      .string()
      .trim()
      .regex(/^\+[1-9]\d{7,14}$/, "Phone must be in international format"),
    /** A game account password, for login top-ups only: sent as typed, never trimmed */
    PASSWORD: z.string().min(1).max(128),
    /** The country of the Steam account the game is sent to */
    STEAM_COUNTRY: z.string().regex(/^[A-Z]{2}$/),
    STEAM_INVITE: z.string().trim().regex(STEAM_INVITE, "Send the full Steam quick invite link"),
  })
  .partial()
  .strict();

export const idempotencyKeyField = z.string().uuid("A new UUID per purchase attempt");

const paymentProviderField = z.enum(["CASHLY", "JUST2PAY"]);

/** Pays an unpaid order; without a provider, the one it was last sent to */
export const payOrderSchema = z
  .object({ id: uuidField, paymentProvider: paymentProviderField.optional() })
  .strict();

const orderRequest = {
  packageId: uuidField,
  quantity: z.number().int().min(1).max(100).default(1),
  fields: checkoutFieldsSchema.default({}),
  /** The listId from getServers, when the server was picked from that list */
  serverListId: uuidField.optional(),
  /** One of the public settings' paymentMethods */
  paymentProvider: paymentProviderField.optional(),
};

const couponCode = z.string().trim().min(1).max(40);

/** A signed-in customer places an order. expectedTotal: what they saw; a higher price refuses the order */
export const placeOrderSchema = z
  .object({
    ...orderRequest,
    couponCode: couponCode.optional(),
    expectedTotal: z.number().positive().max(10_000_000).optional(),
    idempotencyKey: idempotencyKeyField,
  })
  .strict();

export const quoteSchema = z
  .object({
    packageId: uuidField,
    quantity: orderRequest.quantity,
    fields: checkoutFieldsSchema.omit({ PASSWORD: true }).default({}),
    couponCode: couponCode.optional(),
    replacesOrderId: uuidField.optional(),
  })
  .strict();

export const savedAccountsSchema = z.object({ productId: uuidField }).strict();
export const removeSavedAccountSchema = z
  .object({ productId: uuidField, key: z.string().min(1).max(254) })
  .strict();

export const reviewSchema = z
  .object({
    id: uuidField,
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(500).optional(),
  })
  .strict();

/** A new customer: the account and the order in one request */
export const checkoutSchema = z
  .object({
    ...registerFields,
    otp: sixDigitCode.optional(),
    locale: localeField,
    acceptTerms: z.literal(true, { message: "Accept the terms to continue" }),
    ...orderRequest,
    idempotencyKey: idempotencyKeyField,
  })
  .strict();

/** A new link for an order whose first one did not work */
export const steamInviteSchema = z
  .object({
    id: uuidField,
    inviteUrl: checkoutFieldsSchema.shape.STEAM_INVITE.unwrap(),
    country: checkoutFieldsSchema.shape.STEAM_COUNTRY,
  })
  .strict();

export const verifyPlayerSchema = z
  .object({ packageId: uuidField, fields: checkoutFieldsSchema, serverListId: uuidField.optional() })
  .strict();

export const serversSchema = z.object({ packageId: uuidField }).strict();

export const orderStatusField = z.enum([
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
  "CANCELED",
]);

export const myOrdersSchema = z
  .object({
    ...pageQuery,
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: orderStatusField.optional(),
  })
  .strict();

export type PlaceOrderInput = z.input<typeof placeOrderSchema>;
export type PayOrderInput = z.input<typeof payOrderSchema>;
export type QuoteInput = z.input<typeof quoteSchema>;
export type ReviewInput = z.input<typeof reviewSchema>;
export type CheckoutInput = z.input<typeof checkoutSchema>;
export type VerifyPlayerInput = z.input<typeof verifyPlayerSchema>;
export type MyOrdersInput = z.input<typeof myOrdersSchema>;
