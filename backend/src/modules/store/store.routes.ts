import { type Request, type Response, Router } from 'express';
import { z } from 'zod';
import { doc } from '../../docs/openapi';
import { STORE_PAGES } from '../settings/settings.service';
import * as store from './store.service';

/** The store front's reads. Public: no sign-in, nothing private */
const router = Router();
const tag = 'Store';

const zoneQuery = z.object({ zone: z.string().trim().length(2).optional() });
const searchQuery = zoneQuery.extend({ q: z.string().trim().max(100).optional() });
const slugParams = z.object({ slug: z.string().trim().min(1).max(120) });
const pageParams = z.object({ key: z.enum(STORE_PAGES) });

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
  summary: 'A category and its products; {redirect: slug} for an old slug',
  params: slugParams,
  query: zoneQuery,
});
router.get('/categories/:slug', async (req: Request, res: Response) => {
  res.json(await store.category(slugParams.parse(req.params).slug, zoneQuery.parse(req.query).zone));
});

doc({
  method: 'get',
  path: '/store/products',
  tag,
  summary: 'Search products (q), priced in the zone',
  query: searchQuery,
});
router.get('/products', async (req: Request, res: Response) => {
  const { q, zone } = searchQuery.parse(req.query);
  res.json(await store.search(q, zone));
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
  path: '/store/pages/{key}',
  tag,
  summary: 'A store text page (about, terms, privacy, refund)',
  params: pageParams,
});
router.get('/pages/:key', async (req: Request, res: Response) => {
  res.json(await store.page(pageParams.parse(req.params).key));
});

export default router;
