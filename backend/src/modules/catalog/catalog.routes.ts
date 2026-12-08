import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import * as catalog from './catalog.controller';
import {
  compareQuery,
  listGiftCardsQuery,
  listGroupsQuery,
  listRegionsQuery,
  listTopupRegionsQuery,
  listTopupsQuery,
} from './catalog.schema';

/** Mounted twice: /topups and /gift-cards. Read-only views of what the providers sell (filled by the sync). */
export const topupsRoutes = Router();
export const giftCardsRoutes = Router();
/** Mounted at /compare: one search across every provider */
export const compareRoutes = Router();

topupsRoutes.use(authenticate);
giftCardsRoutes.use(authenticate);
compareRoutes.use(authenticate);

doc({
  method: 'get',
  path: '/topups',
  tag: 'Top-ups',
  summary: "List a provider's top-up packages",
  auth: true,
  query: listTopupsQuery,
});
topupsRoutes.get('/', authorize('providers:read'), catalog.listTopups);

doc({
  method: 'get',
  path: '/topups/games',
  tag: 'Top-ups',
  summary: "A provider's games, with package counts",
  auth: true,
  query: listGroupsQuery,
});
topupsRoutes.get('/games', authorize('providers:read'), catalog.listGames);

doc({
  method: 'get',
  path: '/topups/regions',
  tag: 'Top-ups',
  summary: "The regions one game's packages are sold for, with package counts",
  auth: true,
  query: listTopupRegionsQuery,
});
topupsRoutes.get('/regions', authorize('providers:read'), catalog.listTopupRegions);

doc({
  method: 'get',
  path: '/gift-cards',
  tag: 'Gift cards',
  summary: "List a provider's gift cards",
  auth: true,
  query: listGiftCardsQuery,
});
giftCardsRoutes.get('/', authorize('providers:read'), catalog.listGiftCards);

doc({
  method: 'get',
  path: '/gift-cards/brands',
  tag: 'Gift cards',
  summary: "A provider's gift card brands/platforms, with card counts",
  auth: true,
  query: listGroupsQuery,
});
giftCardsRoutes.get('/brands', authorize('providers:read'), catalog.listBrands);

doc({
  method: 'get',
  path: '/gift-cards/regions',
  tag: 'Gift cards',
  summary: "The regions one brand's cards are sold for, with card counts",
  auth: true,
  query: listRegionsQuery,
});
giftCardsRoutes.get('/regions', authorize('providers:read'), catalog.listRegions);

doc({
  method: 'get',
  path: '/compare',
  tag: 'Compare',
  summary: 'Search every provider at once and group the same product, to compare prices and stock',
  auth: true,
  query: compareQuery,
});
compareRoutes.get('/', authorize('providers:read'), catalog.compare);
