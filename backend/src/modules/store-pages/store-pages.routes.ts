import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { pageKeyParams, savePageBody } from './store-pages.schema';
import * as pages from './store-pages.service';

const router = Router();
const tag = 'Store pages';

router.use(authenticate);

doc({
  method: 'get',
  path: '/store-pages',
  tag,
  summary:
    'The store text pages (about, terms, privacy, refund, delivery, contact) and whether each has text',
  auth: true,
});
router.get('/', authorize('settings:read'), async (_req: Request, res: Response) => {
  res.json(await pages.list());
});

doc({
  method: 'get',
  path: '/store-pages/{key}',
  tag,
  summary: 'One page to edit: its HTML in both languages and its search-engine title and description',
  auth: true,
  params: pageKeyParams,
});
router.get('/:key', authorize('settings:read'), async (req: Request, res: Response) => {
  res.json(await pages.get(pageKeyParams.parse(req.params).key));
});

doc({
  method: 'put',
  path: '/store-pages/{key}',
  tag,
  summary: 'Save a page. The HTML is cleaned to safe tags; empty text clears a field',
  auth: true,
  params: pageKeyParams,
  body: savePageBody,
});
router.put('/:key', authorize('settings:write'), async (req: Request, res: Response) => {
  res.json(await pages.save(pageKeyParams.parse(req.params).key, savePageBody.parse(req.body)));
});

export default router;
