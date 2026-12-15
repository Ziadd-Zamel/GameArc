import { z } from 'zod';
import { otpField, registerFields } from '../auth/auth.schema';
import { placeOrderBody } from '../orders/orders.schema';

/**
 * Checkout for a new customer in one request: the account details (name, email, phone, password), the emailed
 * sign-up code (POST /auth/register/send-otp sends it), the SMS code when the store asks for one, and the order (package, quantity, its fields). No price: the server prices it.
 * The country is Egypt, so no zoneId. Unknown fields are refused (no role, no price, no user id).
 */
export const checkoutBody = z
  .object({
    ...registerFields,
    /** The sign-up code emailed to this address: the account is created with the email verified */
    emailCode: otpField,
    /** Only when the store asks for the SMS code (requirePhoneOtp) */
    otp: otpField.optional(),
    /** The store's terms must be accepted to buy */
    acceptTerms: z.literal(true, { message: 'Accept the terms to continue' }),
    ...placeOrderBody.omit({ zoneId: true }).shape,
  })
  .strict();
export type CheckoutBody = z.infer<typeof checkoutBody>;

/** A new UUID per attempt; the same one on a retry (double click, lost answer) returns the same order */
export const idempotencyHeader = z.string().trim().uuid('Send an Idempotency-Key header (a new UUID)');
