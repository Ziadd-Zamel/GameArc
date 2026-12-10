import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import * as overview from './overview.service';

const router = Router();

router.use(authenticate);

doc({
  method: 'get',
  path: '/overview',
  tag: 'Overview',
  summary: "The dashboard's home: numbers, what needs attention, price watch, provider balances",
  auth: true,
});
router.get('/', authorize('overview:read'), async (_req: Request, res: Response) => {
  res.json(await overview.get());
});

export default router;
