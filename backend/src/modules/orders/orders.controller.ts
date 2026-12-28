import { can } from '../../config/roles';
import { payLink as openPayLink } from '../payments/payment-choice';
import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import {
  adminPlaceOrderBody,
  attemptParams,
  listOrdersQuery,
  markPaidBody,
  myOrdersQuery,
  noteBody,
  optionalIdempotencyKey,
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
import * as ordersService from './orders.service';
import { createReviewBody } from '../reviews/reviews.schema';
import * as reviewsService from '../reviews/reviews.service';

const id = (req: Request) => idParams.parse(req.params).id;

// Customer
export async function place(req: Request, res: Response) {
  const idempotencyKey = optionalIdempotencyKey.parse(req.get('Idempotency-Key'));
  res
    .status(201)
    .json(
      await ordersService.place(req.user!.id, placeOrderBody.parse(req.body), undefined, { idempotencyKey }),
    );
}
export async function listMine(req: Request, res: Response) {
  res.json(await ordersService.listMine(req.user!.id, myOrdersQuery.parse(req.query)));
}
export async function getMine(req: Request, res: Response) {
  res.json(await ordersService.getMine(req.user!.id, id(req)));
}
export async function payLink(req: Request, res: Response) {
  const { paymentProvider } = payBody.parse(req.body ?? {});
  res.json(await openPayLink(req.user!.id, id(req), paymentProvider));
}

export async function sendSteamInvite(req: Request, res: Response) {
  const { inviteUrl, country } = steamInviteBody.parse(req.body);
  res.json(await ordersService.sendSteamInvite(req.user!.id, id(req), inviteUrl, country));
}

export async function cancelMine(req: Request, res: Response) {
  res.json(await ordersService.cancelMine(req.user!.id, id(req)));
}
/** Signed in as staff who can place orders: may look up hidden products (dashboard preview) */
const isStaff = (req: Request) => !!req.user && can(req.user.role, 'orders:write');

export async function verifyPlayer(req: Request, res: Response) {
  res.json(await ordersService.verifyPlayer(verifyPlayerBody.parse(req.body), isStaff(req)));
}
export async function quote(req: Request, res: Response) {
  const answer = await ordersService.quote(req.user, quoteBody.parse(req.body), isStaff(req));
  // A code that doesn't exist counts as a wrong guess (couponLimiter)
  res.locals.wrongCoupon = answer.coupon?.status === 'INVALID';
  res.json(answer);
}
export async function savedAccounts(req: Request, res: Response) {
  res.json(await ordersService.savedAccounts(req.user!.id, savedAccountsQuery.parse(req.query).productId));
}
export async function removeSavedAccount(req: Request, res: Response) {
  const { productId, key } = removeSavedAccountBody.parse(req.body);
  await ordersService.removeSavedAccount(req.user!.id, productId, key);
  res.status(204).end();
}
export async function review(req: Request, res: Response) {
  res.status(201).json(await reviewsService.create(req.user!.id, id(req), createReviewBody.parse(req.body)));
}
export async function servers(req: Request, res: Response) {
  res.json(await ordersService.servers(serversQuery.parse(req.query).packageId, isStaff(req)));
}

export async function steamCountries(req: Request, res: Response) {
  res.json(await ordersService.steamCountries(serversQuery.parse(req.query).packageId, isStaff(req)));
}

// Admin
export async function adminPlace(req: Request, res: Response) {
  const { zoneId, ...body } = adminPlaceOrderBody.parse(req.body);
  res.status(201).json(await ordersService.place(req.user!.id, body, zoneId, { staff: true }));
}
export async function list(req: Request, res: Response) {
  res.json(await ordersService.list(listOrdersQuery.parse(req.query)));
}
export async function getById(req: Request, res: Response) {
  res.json(await ordersService.getById(id(req)));
}
export async function markPaid(req: Request, res: Response) {
  res.json(await ordersService.adminMarkPaid(id(req), markPaidBody.parse(req.body ?? {})));
}
export async function fulfillNow(req: Request, res: Response) {
  res.json(await ordersService.fulfillNow(id(req)));
}
export async function retry(req: Request, res: Response) {
  res.json(await ordersService.retry(id(req)));
}
export async function refresh(req: Request, res: Response) {
  res.json(await ordersService.refresh(id(req)));
}
export async function cancel(req: Request, res: Response) {
  res.json(await ordersService.cancel(id(req), reasonBody.parse(req.body ?? {}).reason));
}
export async function refund(req: Request, res: Response) {
  res.json(await ordersService.refund(id(req), reasonBody.parse(req.body ?? {}).reason));
}
export async function setNote(req: Request, res: Response) {
  res.json(await ordersService.setNote(id(req), noteBody.parse(req.body).note));
}
export async function markAttemptFailed(req: Request, res: Response) {
  const params = attemptParams.parse(req.params);
  res.json(await ordersService.markAttemptFailed(params.id, params.attemptId));
}
