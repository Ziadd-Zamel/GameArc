import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import * as providers from './payment-providers.controller';
import { listPaymentsQuery } from './payment-providers.schema';

const router = Router();
const tag = 'Payment providers';

router.use(authenticate);

doc({
  method: 'get',
  path: '/payment-providers',
  tag,
  summary: 'Payment providers: set up, on or off, webhook address and what it last received (never a key)',
  auth: true,
});
router.get('/', authorize('settings:read'), providers.overview);

doc({
  method: 'post',
  path: '/payment-providers/just2pay/test',
  tag,
  summary: "Asks Just2Pay with this server's key whether shoppers can pay by card: {ok, cardPayable, error}",
  auth: true,
});
router.post('/just2pay/test', authorize('settings:write'), providers.testJust2Pay);

doc({
  method: 'get',
  path: '/payment-providers/payments',
  tag,
  summary: 'Card payments, newest first, with why one was not accepted',
  auth: true,
  query: listPaymentsQuery,
});
router.get('/payments', authorize('orders:read'), providers.listPayments);

doc({
  method: 'post',
  path: '/payment-providers/payments/{id}/check',
  tag,
  summary: 'Ask the provider about one card payment now and act on its answer',
  auth: true,
  params: idParams,
});
router.post('/payments/:id/check', authorize('orders:write'), providers.checkPayment);

export default router;
