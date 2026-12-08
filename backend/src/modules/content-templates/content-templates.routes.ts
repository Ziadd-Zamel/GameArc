import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import * as templates from './content-templates.controller';
import { createTemplateBody, listTemplatesQuery } from './content-templates.schema';

const router = Router();
const tag = 'Content templates';

router.use(authenticate);

doc({
  method: 'get',
  path: '/content-templates',
  tag,
  summary: 'List saved FAQ and step templates',
  auth: true,
  query: listTemplatesQuery,
});
router.get('/', authorize('catalog:read'), templates.list);

doc({
  method: 'post',
  path: '/content-templates',
  tag,
  summary: 'Save a FAQ or step list as a template',
  auth: true,
  body: createTemplateBody,
  status: 201,
});
router.post('/', authorize('catalog:write'), templates.create);

doc({
  method: 'delete',
  path: '/content-templates/{id}',
  tag,
  summary: 'Delete a template (products that used it keep their copy)',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('catalog:write'), templates.remove);

export default router;
