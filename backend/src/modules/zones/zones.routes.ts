import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import * as zones from './zones.controller';
import { createZoneBody, listZonesQuery, updateZoneBody } from './zones.schema';

const router = Router();
const tag = 'Zones';

router.use(authenticate);

doc({ method: 'get', path: '/zones', tag, summary: 'List zones', auth: true, query: listZonesQuery });
router.get('/', authorize('zones:read'), zones.list);

doc({
  method: 'post',
  path: '/zones',
  tag,
  summary: 'Create a zone',
  auth: true,
  body: createZoneBody,
  status: 201,
});
router.post('/', authorize('zones:write'), zones.create);

doc({ method: 'get', path: '/zones/{id}', tag, summary: 'Get a zone', auth: true, params: idParams });
router.get('/:id', authorize('zones:read'), zones.getById);

doc({
  method: 'patch',
  path: '/zones/{id}',
  tag,
  summary: 'Update a zone',
  auth: true,
  params: idParams,
  body: updateZoneBody,
});
router.patch('/:id', authorize('zones:write'), zones.update);

doc({
  method: 'delete',
  path: '/zones/{id}',
  tag,
  summary: 'Delete a zone (only without customers)',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('zones:write'), zones.remove);

export default router;
