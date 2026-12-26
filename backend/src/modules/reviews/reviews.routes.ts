import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import { listReviewsQuery, moderateReviewBody } from './reviews.schema';
import * as reviews from './reviews.service';

/** The dashboard's side of reviews. Customers write theirs with POST /orders/me/{id}/review */
const router = Router();
const tag = 'Reviews';

router.use(authenticate);

doc({
  method: 'get',
  path: '/reviews',
  tag,
  summary: "Buyers' reviews, newest first, and how many wait for approval",
  auth: true,
  query: listReviewsQuery,
});
router.get('/', authorize('reviews:read'), async (req: Request, res: Response) => {
  res.json(await reviews.list(listReviewsQuery.parse(req.query)));
});

doc({
  method: 'patch',
  path: '/reviews/{id}',
  tag,
  summary: 'Approve a review (it then shows in the store) or reject it',
  auth: true,
  params: idParams,
  body: moderateReviewBody,
});
router.patch('/:id', authorize('reviews:write'), async (req: Request, res: Response) => {
  res.json(await reviews.moderate(idParams.parse(req.params).id, moderateReviewBody.parse(req.body).status));
});

doc({
  method: 'delete',
  path: '/reviews/{id}',
  tag,
  summary: 'Delete a review for good (its buyer may then write another)',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('reviews:write'), async (req: Request, res: Response) => {
  await reviews.remove(idParams.parse(req.params).id);
  res.status(204).end();
});

export default router;
