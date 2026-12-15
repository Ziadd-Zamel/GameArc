import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { loginLimiter } from '../../middlewares/rate-limit';
import { idParams } from '../../utils/validators';
import * as users from './users.controller';
import {
  changePasswordBody,
  createUserBody,
  listUsersQuery,
  updateMeBody,
  updateUserBody,
} from './users.schema';

const router = Router();
const tag = 'Users';

router.use(authenticate);

// Current user
doc({ method: 'get', path: '/users/me', tag, summary: 'Get my profile', auth: true });
router.get('/me', users.getMe);

doc({
  method: 'patch',
  path: '/users/me',
  tag,
  summary: 'Update my profile',
  auth: true,
  body: updateMeBody,
});
router.patch('/me', users.updateMe);

doc({
  method: 'post',
  path: '/users/me/password',
  tag,
  summary: 'Change my password',
  auth: true,
  body: changePasswordBody,
  status: 204,
});
// Wrong current passwords count like failed logins: no guessing with a stolen token, no scrypt flood
router.post('/me/password', loginLimiter, users.changePassword);

// Admin
doc({ method: 'get', path: '/users', tag, summary: 'List users', auth: true, query: listUsersQuery });
router.get('/', authorize('users:read'), users.list);

doc({
  method: 'post',
  path: '/users',
  tag,
  summary: 'Create a user',
  auth: true,
  body: createUserBody,
  status: 201,
});
router.post('/', authorize('users:write'), users.create);

doc({ method: 'get', path: '/users/{id}', tag, summary: 'Get a user', auth: true, params: idParams });
router.get('/:id', authorize('users:read'), users.getById);

doc({
  method: 'get',
  path: '/users/{id}/summary',
  tag,
  summary: "A customer's orders by status, money spent and refunded",
  auth: true,
  params: idParams,
});
router.get('/:id/summary', authorize('users:read'), authorize('orders:read'), users.summary);

doc({
  method: 'patch',
  path: '/users/{id}',
  tag,
  summary: 'Update a user',
  auth: true,
  params: idParams,
  body: updateUserBody,
});
router.patch('/:id', authorize('users:write'), users.update);

doc({
  method: 'delete',
  path: '/users/{id}',
  tag,
  summary: 'Delete a user',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('users:write'), users.remove);

export default router;
