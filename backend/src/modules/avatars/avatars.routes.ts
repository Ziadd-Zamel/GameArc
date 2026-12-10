import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import { createAvatarBody, listAvatarsQuery, sortAvatarsBody, updateAvatarBody } from './avatars.schema';
import * as avatars from './avatars.service';

const router = Router();
const tag = 'Avatars';

router.use(authenticate);

doc({
  method: 'get',
  path: '/avatars',
  tag,
  summary: 'The avatars customers can pick, in order, with how many customers use each',
  auth: true,
  query: listAvatarsQuery,
});
router.get('/', authorize('settings:read'), async (req: Request, res: Response) => {
  res.json(await avatars.list(listAvatarsQuery.parse(req.query)));
});

doc({
  method: 'post',
  path: '/avatars',
  tag,
  summary: 'Add an avatar',
  auth: true,
  body: createAvatarBody,
  status: 201,
});
router.post('/', authorize('settings:write'), async (req: Request, res: Response) => {
  res.status(201).json(await avatars.create(createAvatarBody.parse(req.body)));
});

doc({
  method: 'put',
  path: '/avatars/sort',
  tag,
  summary: 'Set the avatars order',
  auth: true,
  body: sortAvatarsBody,
});
router.put('/sort', authorize('settings:write'), async (req: Request, res: Response) => {
  await avatars.sort(sortAvatarsBody.parse(req.body).ids);
  res.status(204).end();
});

doc({
  method: 'patch',
  path: '/avatars/{id}',
  tag,
  summary: 'Change an avatar picture, or turn it on or off',
  auth: true,
  params: idParams,
  body: updateAvatarBody,
});
router.patch('/:id', authorize('settings:write'), async (req: Request, res: Response) => {
  res.json(await avatars.update(idParams.parse(req.params).id, updateAvatarBody.parse(req.body)));
});

doc({
  method: 'delete',
  path: '/avatars/{id}',
  tag,
  summary: 'Delete an avatar (customers using it go back to no avatar)',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('settings:write'), async (req: Request, res: Response) => {
  await avatars.remove(idParams.parse(req.params).id);
  res.status(204).end();
});

export default router;
