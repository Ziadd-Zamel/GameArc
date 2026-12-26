import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { searchField } from '../../utils/validators';
import { productFields } from '../products/products.schema';

export const searchGamesQuery = z.object({
  /** A game's name, or its exact Steam AppID */
  search: z.string().trim().min(1).max(100),
  page: z.coerce.number().int().min(1).max(100).default(1),
});

const appId = z.number().int().positive().max(2_147_483_647);

export const draftGameBody = z.object({ appId }).strict();

/** A game's page as staff edited it. Its kind, category and checkout field are always the same */
const gamePage = productFields.omit({ kind: true, categoryId: true, checkoutFields: true }).strict();

export const addGameBody = z
  .object({
    appId,
    /** The editions to sell, by Steam package id. Left out: all of them */
    packageIds: z.array(z.number().int().positive()).min(1).max(20).optional(),
    /** Profit kept in the price (% of it). The price then follows the supplier's cost */
    marginPct: z.number().min(0).max(90),
    /** Left out: the texts and pictures of the draft, hidden from customers */
    page: gamePage.optional(),
  })
  .strict();

/** The games already added */
export const listAddedQuery = paginationQuery.extend({
  search: searchField.optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

const marginPct = z.number().min(0).max(90);

/** What a game's editions sell for. The price is worked out from the cost, never sent */
export const saveEditionsBody = z
  .object({
    editions: z
      .array(
        z
          .object({
            /** The edition's package id */
            id: z.string().uuid(),
            isActive: z.boolean(),
            marginPct,
            discount: z
              .object({
                type: z.enum(['FIXED', 'PERCENT']),
                value: z.number().positive().max(100_000).multipleOf(0.01),
              })
              .strict()
              .refine((d) => d.type === 'FIXED' || d.value < 100, 'A discount must be below 100%')
              .nullable(),
          })
          .strict(),
      )
      .min(1)
      .max(50)
      .refine((v) => new Set(v.map((e) => e.id)).size === v.length, 'Each edition once'),
  })
  .strict();

/** More editions of an added game, by Steam package id */
export const addEditionsBody = z
  .object({ packageIds: z.array(z.number().int().positive()).min(1).max(20), marginPct })
  .strict();

export type ListAddedQuery = z.infer<typeof listAddedQuery>;
export type SaveEditionsBody = z.infer<typeof saveEditionsBody>;
export type AddEditionsBody = z.infer<typeof addEditionsBody>;
export type SearchGamesQuery = z.infer<typeof searchGamesQuery>;
export type AddGameBody = z.infer<typeof addGameBody>;
export type DraftGameBody = z.infer<typeof draftGameBody>;
