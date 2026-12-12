import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { searchField } from '../../utils/validators';

/**
 * The provider catalog is read-only: it mirrors what each provider sells.
 * What we sell (and for how much) lives in our own products, which link to these rows.
 */
const catalogQuery = paginationQuery.extend({
  providerId: z.string().uuid(),
  search: searchField.optional(),
});

const regionNameField = z.string().trim().min(1).max(100);

/** Packages of one provider, optionally of one game and one region ("Global", "Indonesia"…) */
export const listTopupsQuery = catalogQuery.extend({
  gameId: z.string().uuid().optional(),
  region: regionNameField.optional(),
});

/** The regions one game's packages are sold for */
export const listTopupRegionsQuery = z.object({
  providerId: z.string().uuid(),
  gameId: z.string().uuid(),
});

const platformField = z.string().trim().min(1).max(50);
const regionCodeField = z.string().trim().toUpperCase().min(1).max(30);

/** Gift cards of one provider, optionally of one brand/platform and one region */
export const listGiftCardsQuery = catalogQuery.extend({
  platform: platformField.optional(),
  regionCode: regionCodeField.optional(),
});

/** The regions (countries) one brand's cards are sold for */
export const listRegionsQuery = z.object({
  providerId: z.string().uuid(),
  platform: platformField,
});

/** Games (top-ups) or brands (gift cards) of one provider, to browse by */
export const listGroupsQuery = paginationQuery.extend({
  providerId: z.string().uuid(),
  search: searchField.optional(),
  /** Only what the provider marks popular or trending */
  popular: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

/** One search across every provider, to compare the same product's prices */
export const compareQuery = z.object({
  search: searchField.pipe(z.string().min(2)),
  kind: z.enum(['all', 'topups', 'gift_cards']).default('all'),
  /** Only offers the provider has in stock */
  inStock: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    // prefault: the default goes through the transform (Zod 4's .default would skip it)
    .prefault('false'),
});

export type CompareQuery = z.infer<typeof compareQuery>;
export type ListTopupsQuery = z.infer<typeof listTopupsQuery>;
export type ListGiftCardsQuery = z.infer<typeof listGiftCardsQuery>;
export type ListGroupsQuery = z.infer<typeof listGroupsQuery>;
export type ListRegionsQuery = z.infer<typeof listRegionsQuery>;
export type ListTopupRegionsQuery = z.infer<typeof listTopupRegionsQuery>;
