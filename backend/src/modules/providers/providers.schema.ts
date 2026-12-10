import { z } from 'zod';

export const updateProviderBody = z
  .object({
    /** Warn when the available balance drops below this (provider's price currency); null turns it off */
    lowBalanceAlert: z.number().nonnegative().max(1_000_000_000).nullable(),
    /** Off: no syncs, no orders and not in the price comparison. Its synced catalog is kept */
    isActive: z.boolean(),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export type UpdateProviderBody = z.infer<typeof updateProviderBody>;
