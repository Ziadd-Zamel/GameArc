import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import { createCouponBody, listCouponsQuery, targetsQuery, updateCouponBody } from './discounts.schema';
import * as discounts from './discounts.service';

/** Discount codes, for the dashboard. The first-purchase discount is in the store settings */
const router = Router();
const tag = 'Coupons';

router.use(authenticate);

doc({
  method: 'get',
  path: '/coupons',
  tag,
  summary: 'Coupons, newest first, with their uses and the money given',
  auth: true,
  query: listCouponsQuery,
});
router.get('/', authorize('discounts:read'), async (req: Request, res: Response) => {
  res.json(await discounts.list(listCouponsQuery.parse(req.query)));
});

doc({
  method: 'get',
  path: '/coupons/targets',
  tag,
  summary: 'Categories, products and packages a coupon can be limited to, by name',
  auth: true,
  query: targetsQuery,
});
router.get('/targets', authorize('discounts:read'), async (req: Request, res: Response) => {
  res.json(await discounts.searchTargets(targetsQuery.parse(req.query).search));
});

doc({
  method: 'post',
  path: '/coupons',
  tag,
  summary: 'Create a coupon: an amount or a percentage off',
  auth: true,
  body: createCouponBody,
  status: 201,
});
router.post('/', authorize('discounts:write'), async (req: Request, res: Response) => {
  res.status(201).json(await discounts.create(createCouponBody.parse(req.body)));
});

doc({
  method: 'patch',
  path: '/coupons/{id}',
  tag,
  summary: 'Change a coupon, or turn it on or off. Orders already placed keep their discount',
  auth: true,
  params: idParams,
  body: updateCouponBody,
});
router.patch('/:id', authorize('discounts:write'), async (req: Request, res: Response) => {
  res.json(await discounts.update(idParams.parse(req.params).id, updateCouponBody.parse(req.body)));
});

doc({
  method: 'delete',
  path: '/coupons/{id}',
  tag,
  summary: 'Delete a coupon (its orders keep the code and discount)',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('discounts:write'), async (req: Request, res: Response) => {
  await discounts.remove(idParams.parse(req.params).id);
  res.status(204).end();
});

export default router;
