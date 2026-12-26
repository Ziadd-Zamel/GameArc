import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { localized } from '../../middlewares/locale';
import { authLimiter, couponLimiter, orderLimiter, registerLimiter } from '../../middlewares/rate-limit';
import { checkoutBody, idempotencyHeader } from './checkout.schema';
import * as checkout from './checkout.service';

const router = Router();
const tag = 'Checkout';

doc({
  method: 'post',
  path: '/checkout',
  tag,
  summary:
    'Checkout for a new customer: account details + the order in one request, header Idempotency-Key (UUID). ' +
    'Needs the emailed sign-up code (emailCode, from POST /auth/register/send-otp). Creates the account with the email verified and signs it in, creates the order priced on the ' +
    'server and opens the payment page. 201 { user, accessToken, refreshToken, order, payment: { status: ' +
    'READY (go to paymentUrl) | PAID (test mode) | UNAVAILABLE (account and order kept: retry POST retryPath ' +
    'signed in) } }. Store the session before redirecting to paymentUrl. 409 details.code ACCOUNT_EXISTS: log in ' +
    '(or recover the account) and order with POST /orders. The same key again returns the same order (same ' +
    'email + password only)',
  body: checkoutBody,
  status: 201,
});
router.post(
  '/',
  localized,
  authLimiter,
  orderLimiter,
  couponLimiter,
  registerLimiter,
  async (req: Request, res: Response) => {
    const key = idempotencyHeader.parse(req.get('Idempotency-Key'));
    res.status(201).json(await checkout.checkout(checkoutBody.parse(req.body), key));
  },
);

export default router;
