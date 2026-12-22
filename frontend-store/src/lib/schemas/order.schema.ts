import { z } from "zod";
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
  })
  .partial()
  .strict();

export const idempotencyKeyField = z.string().uuid("A new UUID per purchase attempt");

const orderRequest = {
  packageId: uuidField,
  quantity: z.number().int().min(1).max(100).default(1),
  fields: checkoutFieldsSchema.default({}),
  /** The listId from getServers, when the server was picked from that list */
  serverListId: uuidField.optional(),
};

/** A signed-in customer places an order */
export const placeOrderSchema = z.object({ ...orderRequest, idempotencyKey: idempotencyKeyField }).strict();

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
export type CheckoutInput = z.input<typeof checkoutSchema>;
export type VerifyPlayerInput = z.input<typeof verifyPlayerSchema>;
export type MyOrdersInput = z.input<typeof myOrdersSchema>;
