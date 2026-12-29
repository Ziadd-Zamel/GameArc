import { type Request, type Response, Router } from 'express';
import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { doc } from '../../docs/openapi';
import { localized } from '../../middlewares/locale';
import { publicCache } from '../../middlewares/security';
import { pageKeyParams } from '../store-pages/store-pages.schema';
import { publicPage } from '../store-pages/store-pages.service';
import * as store from './store.service';
import { listActive as activeAvatars } from '../avatars/avatars.service';

/** The store front's reads. Public: no sign-in, nothing private */
const router = Router();
const tag = 'Store';

router.use(publicCache, localized);

const zoneQuery = z.object({ zone: z.string().trim().length(2).optional() });
const productsQuery = paginationQuery.extend({
  zone: zoneQuery.shape.zone,
  q: z.string().trim().max(100).optional(),
  kind: z.enum(['TOPUP', 'GIFT_CARD', 'STEAM_GAME']).optional(),
  /** The price the card says: from minPrice up to, but not including, maxPrice */
  minPrice: z.coerce.number().int().min(0).max(1_000_000).optional(),
  maxPrice: z.coerce.number().int().min(1).max(1_000_000).optional(),
  /** Steam games that have every one of these tags: their keys from /store/games, separated by commas */
  tags: z
    .string()
    .trim()
    .max(200)
    .transform((list) => [...new Set(list.split(',').filter(Boolean))].slice(0, 5).sort())
    .optional(),
  /** One game series, by its slug from /store/games */
  series: z.string().trim().max(60).optional(),
  limit: z.coerce.number().int().min(1).max(48).default(24),
});
export type StoreProductsQuery = z.infer<typeof productsQuery>;
const categoryQuery = productsQuery.omit({
  q: true,
  minPrice: true,
  maxPrice: true,
  tags: true,
  series: true,
});
export type StoreCategoryQuery = z.infer<typeof categoryQuery>;
const gamesQuery = zoneQuery.extend({
  /** Steam AppIDs, the best selling first */
  top: z
    .string()
    .max(2_400)
    .regex(/^\d{1,10}(,\d{1,10})*$/)
    .transform((list) => [...new Set(list.split(',').map(Number))].slice(0, 200))
    .optional(),
});
const reviewsQuery = paginationQuery.extend({
  limit: z.coerce.number().int().min(1).max(20).default(5),
});
const slugParams = z.object({ slug: z.string().trim().min(1).max(120) });

doc({ method: 'get', path: '/store/zones', tag, summary: 'Countries the store sells in' });
router.get('/zones', async (_req: Request, res: Response) => {
  res.json(await store.zones());
});

doc({
  method: 'get',
  path: '/store/home',
  tag,
  summary: 'Home page: slides, categories, featured products and category rows, priced in the zone',
  query: zoneQuery,
});
router.get('/home', async (req: Request, res: Response) => {
  res.json(await store.home(zoneQuery.parse(req.query).zone));
});

doc({ method: 'get', path: '/store/categories', tag, summary: 'Categories that have products' });
router.get('/categories', async (_req: Request, res: Response) => {
  res.json(await store.categories());
});

doc({
  method: 'get',
  path: '/store/categories/{slug}',
  tag,
  summary:
    'A category (with its SEO texts) and its products a page at a time, top-ups or gift cards only (kind); {redirect: slug} for an old slug',
  params: slugParams,
  query: categoryQuery,
});
router.get('/categories/:slug', async (req: Request, res: Response) => {
  res.json(await store.category(slugParams.parse(req.params).slug, categoryQuery.parse(req.query)));
});

doc({
  method: 'get',
  path: '/store/shop',
  tag,
  summary: 'The store page: offers, best sellers and newest products, priced in the zone, and its SEO texts',
  query: zoneQuery,
});
router.get('/shop', async (req: Request, res: Response) => {
  res.json(await store.shop(zoneQuery.parse(req.query).zone));
});

doc({
  method: 'get',
  path: '/store/games',
  tag,
  summary:
    'The Steam games page: the biggest discounts, the best selling (in the order of top), the series and the tags to filter by',
  query: gamesQuery,
});
router.get('/games', async (req: Request, res: Response) => {
  const { zone, top } = gamesQuery.parse(req.query);
  res.json(await store.games(zone, top));
});

doc({
  method: 'get',
  path: '/store/products',
  tag,
  summary:
    'Every product, a page at a time: search by name (q), one kind only (kind), Steam games by tags or series, priced in the zone',
  query: productsQuery,
});
router.get('/products', async (req: Request, res: Response) => {
  res.json(await store.products(productsQuery.parse(req.query)));
});

doc({
  method: 'get',
  path: '/store/products/{slug}',
  tag,
  summary: 'A product page: its regions and packages priced in the zone; {redirect: slug} for an old slug',
  params: slugParams,
  query: zoneQuery,
});
router.get('/products/:slug', async (req: Request, res: Response) => {
  res.json(await store.product(slugParams.parse(req.params).slug, zoneQuery.parse(req.query).zone));
});

doc({
  method: 'get',
  path: '/store/products/{slug}/reviews',
  tag,
  summary: "A product's approved reviews, newest first: {count, average, data, meta}",
  params: slugParams,
  query: reviewsQuery,
});
router.get('/products/:slug/reviews', async (req: Request, res: Response) => {
  res.json(await store.productReviews(slugParams.parse(req.params).slug, reviewsQuery.parse(req.query)));
});

doc({
  method: 'get',
  path: '/store/pages/{key}',
  tag,
  summary:
    'A store text page (about, terms, privacy, refund, delivery, contact): HTML in both languages and its search-engine title and description',
  params: pageKeyParams,
});
router.get('/pages/:key', async (req: Request, res: Response) => {
  res.json(await publicPage(pageKeyParams.parse(req.params).key));
});

doc({
  method: 'get',
  path: '/store/avatars',
  tag,
  summary: 'The avatars a customer can pick for their account',
});
router.get('/avatars', async (_req: Request, res: Response) => {
  res.json(await activeAvatars());
});

doc({
  method: 'get',
  path: '/store/sitemap',
  tag,
  summary:
    'For sitemap.xml: every live product (slug and kind) and published page (key), with when each changed',
});
router.get('/sitemap', async (_req: Request, res: Response) => {
  res.json(await store.sitemap());
});

export default router;
