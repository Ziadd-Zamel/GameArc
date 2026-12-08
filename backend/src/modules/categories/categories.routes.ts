import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import * as categories from './categories.controller';
import {
  createCategoryBody,
  listCategoriesQuery,
  sortCategoriesBody,
  updateCategoryBody,
} from './categories.schema';

const router = Router();
const tag = 'Categories';

router.use(authenticate);

doc({
  method: 'get',
  path: '/categories',
  tag,
  summary: 'List categories',
  auth: true,
  query: listCategoriesQuery,
});
router.get('/', authorize('catalog:read'), categories.list);

doc({
  method: 'post',
  path: '/categories',
  tag,
  summary: 'Create a category',
  auth: true,
  body: createCategoryBody,
  status: 201,
});
router.post('/', authorize('catalog:write'), categories.create);

// Before /:id, so "sort" isn't read as an id
doc({
  method: 'put',
  path: '/categories/sort',
  tag,
  summary: 'Save the order of the categories',
  auth: true,
  body: sortCategoriesBody,
  status: 204,
});
router.put('/sort', authorize('catalog:write'), categories.sort);

doc({
  method: 'get',
  path: '/categories/{id}',
  tag,
  summary: 'Get a category',
  auth: true,
  params: idParams,
});
router.get('/:id', authorize('catalog:read'), categories.getById);

doc({
  method: 'patch',
  path: '/categories/{id}',
  tag,
  summary: 'Update a category',
  auth: true,
  params: idParams,
  body: updateCategoryBody,
});
router.patch('/:id', authorize('catalog:write'), categories.update);

doc({
  method: 'delete',
  path: '/categories/{id}',
  tag,
  summary: 'Delete a category',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('catalog:write'), categories.remove);

export default router;
