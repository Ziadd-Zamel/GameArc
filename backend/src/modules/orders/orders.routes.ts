import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize, optionalAuth } from '../../middlewares/auth';
import { localized } from '../../middlewares/locale';
import {
  couponLimiter,
  orderLimiter,
  providerLookupHourlyLimiter,
  providerLookupLimiter,
} from '../../middlewares/rate-limit';
import { idParams } from '../../utils/validators';
import * as orders from './orders.controller';
import {
  adminPlaceOrderBody,
  attemptParams,
  listOrdersQuery,
  markPaidBody,
  myOrdersQuery,
  noteBody,
  payBody,
  placeOrderBody,
  quoteBody,
  reasonBody,
  removeSavedAccountBody,
  savedAccountsQuery,
  serversQuery,
  steamInviteBody,
  verifyPlayerBody,
} from './orders.schema';
import { createReviewBody } from '../reviews/reviews.schema';

const router = Router();
const tag = 'Orders';

// ── Public (store front, before sign-in): rate limited, they ask the providers ──

doc({
  method: 'post',
  path: '/orders/verify-player',
  tag,
  summary:
    'Check a player ID with the providers: {valid: true|false|null, playerName, message, supported}. supported false: this game has no check',
  body: verifyPlayerBody,
});
router.post(
  '/verify-player',
  optionalAuth,
  providerLookupLimiter,
  providerLookupHourlyLimiter,
  orders.verifyPlayer,
);

doc({
  method: 'get',
  path: '/orders/servers',
  tag,
  summary: 'Servers to pick from for a package; send listId with the order',
  query: serversQuery,
});
// Only the general limit: lists are kept an hour per package, so shoppers sharing an IP can't use up the providers' quota
router.get('/servers', optionalAuth, orders.servers);

doc({
  method: 'get',
  path: '/orders/steam-countries',
  tag,
  summary:
    'Steam games: the account countries an edition can be sent to, {countries: ["EG", …]}. Send the chosen one as fields.STEAM_COUNTRY',
  query: serversQuery,
});
router.get('/steam-countries', optionalAuth, orders.steamCountries);

doc({
  method: 'post',
  path: '/orders/quote',
  tag,
  summary:
    'What an order would cost now: {subtotal, discount: {kind: COUPON|FIRST_PURCHASE, amount, code}|null, total, coupon: ' +
    '{status: APPLIED|BEATEN|INVALID|EXPIRED|USED_UP|USED_BY_YOU|MIN_ORDER|NOT_FOR_THIS}|null, firstPurchaseHeldBy, ' +
    'doubleTaken: {reason: USED|GAME_ACCOUNT|UNPAID, order}|null}. ' +
    'Signed in or not; saves nothing. Send total back as expectedTotal with the order',
  body: quoteBody,
});
router.post('/quote', optionalAuth, couponLimiter, orders.quote);

router.use(authenticate);

// ── Customer (store front) ──────────────────────────────────────────────

doc({
  method: 'post',
  path: '/orders',
  tag,
  summary:
    'Checkout for a signed-in customer: place an order (waits for payment) for the account in the token, never a ' +
    'user id from the body. Price from the customer zone, calculated on the server; fields by the product checkout ' +
    'fields. Optional header Idempotency-Key (UUID): the same key again returns the same order. The answer has ' +
    'paymentUrl (Cashly, or Just2Pay for paymentProvider JUST2PAY) when online payment is on; without one, retry ' +
    'POST /orders/me/{id}/pay',
  auth: true,
  body: placeOrderBody,
  status: 201,
});
router.post('/', localized, orderLimiter, couponLimiter, orders.place);

doc({ method: 'get', path: '/orders/me', tag, summary: 'My orders', auth: true, query: myOrdersQuery });
router.get('/me', localized, orders.listMine);

// Before /me/:id, which would take "accounts" for an id
doc({
  method: 'get',
  path: '/orders/me/accounts',
  tag,
  summary: 'The game accounts I topped up before in a product (never passwords), newest first, at most 5',
  auth: true,
  query: savedAccountsQuery,
});
router.get('/me/accounts', orders.savedAccounts);

doc({
  method: 'post',
  path: '/orders/me/accounts/remove',
  tag,
  summary: 'Forget one of my saved game accounts (its orders stay)',
  auth: true,
  body: removeSavedAccountBody,
  status: 204,
});
router.post('/me/accounts/remove', orders.removeSavedAccount);

doc({
  method: 'post',
  path: '/orders/me/{id}/review',
  tag,
  summary:
    'Review one of my delivered orders, once: 1 to 5 stars and an optional comment. Shown after approval',
  auth: true,
  params: idParams,
  body: createReviewBody,
  status: 201,
});
router.post('/me/:id/review', orderLimiter, orders.review);

doc({
  method: 'get',
  path: '/orders/me/{id}',
  tag,
  summary: 'One of my orders',
  auth: true,
  params: idParams,
});
router.get('/me/:id', localized, orders.getMine);

doc({
  method: 'post',
  path: '/orders/me/{id}/cancel',
  tag,
  summary: 'Cancel one of my unpaid orders',
  auth: true,
  params: idParams,
});
router.post('/me/:id/cancel', localized, orders.cancelMine);

doc({
  method: 'post',
  path: '/orders/me/{id}/steam-invite',
  tag,
  summary:
    'A new Steam invite link, and the account country when it was wrong, for my order that waits for one (waitingFor NEW_INVITE): the gift is sent again',
  auth: true,
  params: idParams,
  body: steamInviteBody,
});
router.post('/me/:id/steam-invite', localized, orderLimiter, orders.sendSteamInvite);

doc({
  method: 'post',
  path: '/orders/me/{id}/pay',
  tag,
  summary:
    'The payment link for one of my unpaid orders (made now if placing the order could not get one). ' +
    'paymentProvider pays it another way',
  auth: true,
  params: idParams,
  body: payBody,
});
router.post('/me/:id/pay', localized, orderLimiter, orders.payLink);

// ── Admin ───────────────────────────────────────────────────────────────

doc({ method: 'get', path: '/orders', tag, summary: 'List orders', auth: true, query: listOrdersQuery });
router.get('/', authorize('orders:read'), orders.list);

doc({
  method: 'post',
  path: '/orders/admin',
  tag,
  summary: 'Staff: place an order for your own account in a chosen country (to test buying)',
  auth: true,
  body: adminPlaceOrderBody,
  status: 201,
});
router.post('/admin', authorize('orders:write'), orderLimiter, orders.adminPlace);

doc({
  method: 'get',
  path: '/orders/{id}',
  tag,
  summary: 'Order with provider attempts',
  auth: true,
  params: idParams,
});
router.get('/:id', authorize('orders:read'), orders.getById);

const action = (path: string, summary: string, body?: typeof markPaidBody | typeof reasonBody) =>
  doc({ method: 'post', path: `/orders/{id}/${path}`, tag, summary, auth: true, params: idParams, body });

action('mark-paid', 'Mark as paid (payment confirmed outside); it then goes to the providers', markPaidBody);
router.post('/:id/mark-paid', authorize('orders:write'), orders.markPaid);

action('fulfill', 'Send a paid order to the providers now (when auto fulfil is off)');
router.post('/:id/fulfill', authorize('orders:write'), orders.fulfillNow);

action('retry', 'Try a failed order again');
router.post('/:id/retry', authorize('orders:write'), orders.retry);

action('refresh', 'Ask the providers about running orders now');
router.post('/:id/refresh', authorize('orders:write'), orders.refresh);

action('cancel', 'Cancel (nothing bought yet)', reasonBody);
router.post('/:id/cancel', authorize('orders:write'), orders.cancel);

action('refund', 'Record that the customer was refunded', reasonBody);
router.post('/:id/refund', authorize('orders:write'), orders.refund);

doc({
  method: 'patch',
  path: '/orders/{id}/note',
  tag,
  summary: 'Admin note',
  auth: true,
  params: idParams,
  body: noteBody,
});
router.patch('/:id/note', authorize('orders:write'), orders.setNote);

doc({
  method: 'post',
  path: '/orders/{id}/attempts/{attemptId}/mark-failed',
  tag,
  summary: 'A provider order with no answer never went through: the next provider may be tried',
  auth: true,
  params: attemptParams,
});
router.post('/:id/attempts/:attemptId/mark-failed', authorize('orders:write'), orders.markAttemptFailed);

export default router;
