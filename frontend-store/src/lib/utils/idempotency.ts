/**
 * Idempotency keys for orders: one new UUID per purchase attempt, reused when the same attempt is sent again
 * (double click, lost answer), so the API returns the order it already made instead of making a second one.
 * Make a new key only when the customer changes what they are buying.
 */
export const newIdempotencyKey = () => crypto.randomUUID();
