import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authLimiter, orderLimiter } from '../../middlewares/rate-limit';
import { checkoutIdParams, idempotencyHeader, registerOrderBody } from './checkout.schema';
import * as checkout from './checkout.service';

const router = Router();
const tag = 'Checkout';

doc({
  method: 'post',
  path: '/checkout/register-order',
  tag,
  summary:
    'Guest checkout: sign-up details (+ SMS code when required) and the order. Header Idempotency-Key (UUID). ' +
    'Saves no account or order: returns checkoutId and paymentUrl; the account and order are made when paid. ' +
    'Test mode: paid at once, with tokens',
  body: registerOrderBody,
  status: 201,
});
router.post('/register-order', authLimiter, orderLimiter, async (req: Request, res: Response) => {
  const key = idempotencyHeader.parse(req.get('Idempotency-Key'));
  res.status(201).json(await checkout.registerOrder(registerOrderBody.parse(req.body), key));
});

doc({
  method: 'get',
  path: '/checkout/{id}',
  tag,
  summary:
    'A guest checkout: PENDING_PAYMENT (with paymentUrl) or PAID (with the order). For the page the payment returns to',
  params: checkoutIdParams,
});
router.get('/:id', async (req: Request, res: Response) => {
  res.json(await checkout.status(checkoutIdParams.parse(req.params).id));
});

export default router;
