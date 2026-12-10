import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import {
  createFaqBody,
  homeSeoBody,
  saveSectionBody,
  sectionParams,
  sortFaqsBody,
  updateFaqBody,
} from './home-page.schema';
import * as home from './home-page.service';

const router = Router();
const tag = 'Home page';

router.use(authenticate);

doc({
  method: 'get',
  path: '/home-page',
  tag,
  summary:
    'The home page manager: each section (categories, top-ups, popular, gift cards) with its picks, the FAQs and the SEO texts',
  auth: true,
});
router.get('/', authorize('settings:read'), async (_req: Request, res: Response) => {
  res.json(await home.get());
});

doc({
  method: 'put',
  path: '/home-page/sections/{key}',
  tag,
  summary:
    'Save a section: its picks in order (category ids, or product ids: top-ups only, gift cards only, or both for popular) and whether it shows. Up to 10, popular up to 5',
  auth: true,
  params: sectionParams,
  body: saveSectionBody,
});
router.put('/sections/:key', authorize('settings:write'), async (req: Request, res: Response) => {
  res.json(await home.saveSection(sectionParams.parse(req.params).key, saveSectionBody.parse(req.body)));
});

doc({
  method: 'put',
  path: '/home-page/seo',
  tag,
  summary: "Save the home page's search-engine title and description",
  auth: true,
  body: homeSeoBody,
});
router.put('/seo', authorize('settings:write'), async (req: Request, res: Response) => {
  res.json(await home.saveSeo(homeSeoBody.parse(req.body)));
});

doc({
  method: 'post',
  path: '/home-page/faqs',
  tag,
  summary: 'Add a question',
  auth: true,
  body: createFaqBody,
  status: 201,
});
router.post('/faqs', authorize('settings:write'), async (req: Request, res: Response) => {
  res.status(201).json(await home.createFaq(createFaqBody.parse(req.body)));
});

doc({
  method: 'put',
  path: '/home-page/faqs/sort',
  tag,
  summary: 'Reorder the questions',
  auth: true,
  body: sortFaqsBody,
});
router.put('/faqs/sort', authorize('settings:write'), async (req: Request, res: Response) => {
  res.json(await home.sortFaqs(sortFaqsBody.parse(req.body).ids));
});

doc({
  method: 'patch',
  path: '/home-page/faqs/{id}',
  tag,
  summary: 'Update a question',
  auth: true,
  params: idParams,
  body: updateFaqBody,
});
router.patch('/faqs/:id', authorize('settings:write'), async (req: Request, res: Response) => {
  res.json(await home.updateFaq(idParams.parse(req.params).id, updateFaqBody.parse(req.body)));
});

doc({
  method: 'delete',
  path: '/home-page/faqs/{id}',
  tag,
  summary: 'Delete a question',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/faqs/:id', authorize('settings:write'), async (req: Request, res: Response) => {
  await home.removeFaq(idParams.parse(req.params).id);
  res.status(204).end();
});

export default router;
