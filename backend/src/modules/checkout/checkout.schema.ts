import { z } from 'zod';
import { otpField, registerFields } from '../auth/auth.schema';
import { placeOrderBody } from '../orders/orders.schema';

/**
 * Guest checkout in one request (after POST /auth/register/send-otp): the new customer's details, the SMS code
 * when the store asks for one, and the order. The country is Egypt, so no zoneId.
 */
export const registerOrderBody = z
  .object({
    ...registerFields,
    /** Only when the store asks for the SMS code (requirePhoneOtp) */
    otp: otpField.optional(),
    ...placeOrderBody.omit({ zoneId: true }).shape,
  })
  .strict();
export type RegisterOrderBody = z.infer<typeof registerOrderBody>;

export const checkoutIdParams = z.object({ id: z.string().uuid() });

/** A new UUID per attempt; the same one on a retry (double click, lost answer) returns the same order */
export const idempotencyHeader = z.string().trim().uuid('Send an Idempotency-Key header (a new UUID)');
