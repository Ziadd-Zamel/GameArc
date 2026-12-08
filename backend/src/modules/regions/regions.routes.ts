import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import * as regions from './regions.controller';
import { createRegionBody, listRegionsQuery, updateRegionBody } from './regions.schema';

const router = Router();
const tag = 'Regions';

router.use(authenticate);

doc({ method: 'get', path: '/regions', tag, summary: 'List regions', auth: true, query: listRegionsQuery });
router.get('/', authorize('catalog:read'), regions.list);

doc({
  method: 'post',
  path: '/regions',
  tag,
  summary: 'Create a region',
  auth: true,
  body: createRegionBody,
  status: 201,
});
router.post('/', authorize('catalog:write'), regions.create);

doc({ method: 'get', path: '/regions/{id}', tag, summary: 'Get a region', auth: true, params: idParams });
router.get('/:id', authorize('catalog:read'), regions.getById);

doc({
  method: 'patch',
  path: '/regions/{id}',
  tag,
  summary: 'Update a region',
  auth: true,
  params: idParams,
  body: updateRegionBody,
});
router.patch('/:id', authorize('catalog:write'), regions.update);

doc({
  method: 'delete',
  path: '/regions/{id}',
  tag,
  summary: 'Delete a region',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('catalog:write'), regions.remove);

export default router;
