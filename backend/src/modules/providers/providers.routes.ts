import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import * as providers from './providers.controller';
import { updateProviderBody } from './providers.schema';

const router = Router();
const tag = 'Providers';

router.use(authenticate);

doc({ method: 'get', path: '/providers', tag, summary: 'List providers with sync status', auth: true });
router.get('/', authorize('providers:read'), providers.list);

doc({ method: 'get', path: '/providers/{id}', tag, summary: 'Get a provider', auth: true, params: idParams });
router.get('/:id', authorize('providers:read'), providers.getById);

doc({
  method: 'patch',
  path: '/providers/{id}',
  tag,
  summary: "Update a provider's low-balance alert",
  auth: true,
  params: idParams,
  body: updateProviderBody,
});
router.patch('/:id', authorize('providers:write'), providers.update);

doc({
  method: 'get',
  path: '/providers/{id}/balance',
  tag,
  summary: 'Our live account balance at the provider',
  auth: true,
  params: idParams,
});
router.get('/:id/balance', authorize('providers:read'), providers.balance);

doc({
  method: 'post',
  path: '/providers/{id}/sync',
  tag,
  summary: "Start a background sync of the provider's catalog",
  auth: true,
  params: idParams,
  status: 202,
});
router.post('/:id/sync', authorize('providers:write'), providers.sync);

export default router;
