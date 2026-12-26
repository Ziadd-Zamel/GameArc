import { z } from 'zod';

export const searchGamesQuery = z.object({
  /** A game's name, or its exact Steam AppID */
  search: z.string().trim().min(1).max(100),
  page: z.coerce.number().int().min(1).max(100).default(1),
});

export const addGameBody = z
  .object({
    appId: z.number().int().positive().max(2_147_483_647),
    /** The editions to sell, by Steam package id. Left out: all of them */
    packageIds: z.array(z.number().int().positive()).min(1).max(20).optional(),
    /** Profit kept in the price (% of it). The price then follows the supplier's cost */
    marginPct: z.number().min(0).max(90),
  })
  .strict();

export type SearchGamesQuery = z.infer<typeof searchGamesQuery>;
export type AddGameBody = z.infer<typeof addGameBody>;
