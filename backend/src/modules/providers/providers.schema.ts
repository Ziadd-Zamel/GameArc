import { z } from 'zod';

export const updateProviderBody = z
  .object({
    /** Warn when the available balance drops below this (provider's price currency); null turns it off */
    lowBalanceAlert: z.number().nonnegative().max(1_000_000_000).nullable(),
  })
  .strict();

export type UpdateProviderBody = z.infer<typeof updateProviderBody>;
