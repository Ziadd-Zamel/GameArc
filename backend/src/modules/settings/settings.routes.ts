import { publicCache } from '../../middlewares/security';
import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { localized } from '../../middlewares/locale';
import { authenticate, authorize } from '../../middlewares/auth';
import * as settings from './settings.controller';
import { updateSettingsBody } from './settings.schema';

const router = Router();
const tag = 'Settings';

doc({
  method: 'get',
  path: '/settings/public',
  tag,
  summary: 'Store name, support and social links, maintenance (for the store front)',
});
router.get('/public', publicCache, localized, settings.getPublic);

doc({ method: 'get', path: '/settings', tag, summary: 'All store settings', auth: true });
router.get('/', authenticate, authorize('settings:read'), settings.get);

doc({
  method: 'put',
  path: '/settings',
  tag,
  summary: 'Change store settings (only the fields sent)',
  auth: true,
  body: updateSettingsBody,
});
router.put('/', authenticate, authorize('settings:write'), settings.update);

export default router;
