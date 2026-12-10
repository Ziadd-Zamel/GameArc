import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import { createSlideBody, sortSlidesBody, updateSlideBody } from './home-slides.schema';
import * as slides from './home-slides.service';

const router = Router();
const tag = 'Home slides';

router.use(authenticate);

doc({
  method: 'get',
  path: '/home-slides',
  tag,
  summary: 'The store home page slides, in order',
  auth: true,
});
router.get('/', authorize('settings:read'), async (_req: Request, res: Response) => {
  res.json(await slides.list());
});

doc({
  method: 'post',
  path: '/home-slides',
  tag,
  summary: 'Add a slide',
  auth: true,
  body: createSlideBody,
  status: 201,
});
router.post('/', authorize('settings:write'), async (req: Request, res: Response) => {
  res.status(201).json(await slides.create(createSlideBody.parse(req.body)));
});

doc({
  method: 'put',
  path: '/home-slides/sort',
  tag,
  summary: 'Set the slides order',
  auth: true,
  body: sortSlidesBody,
});
router.put('/sort', authorize('settings:write'), async (req: Request, res: Response) => {
  res.json(await slides.sort(sortSlidesBody.parse(req.body).ids));
});

doc({
  method: 'patch',
  path: '/home-slides/{id}',
  tag,
  summary: 'Change a slide',
  auth: true,
  params: idParams,
  body: updateSlideBody,
});
router.patch('/:id', authorize('settings:write'), async (req: Request, res: Response) => {
  res.json(await slides.update(idParams.parse(req.params).id, updateSlideBody.parse(req.body)));
});

doc({
  method: 'delete',
  path: '/home-slides/{id}',
  tag,
  summary: 'Delete a slide',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('settings:write'), async (req: Request, res: Response) => {
  await slides.remove(idParams.parse(req.params).id);
  res.status(204).end();
});

export default router;
