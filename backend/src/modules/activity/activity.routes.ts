import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { listActivityQuery } from './activity.schema';
import * as activity from './activity.service';

const router = Router();
const tag = 'Activity';

router.use(authenticate);

doc({
  method: 'get',
  path: '/activity',
  tag,
  summary: 'The activity log, newest first',
  auth: true,
  query: listActivityQuery,
});
router.get('/', authorize('activity:read'), async (req: Request, res: Response) => {
  res.json(await activity.list(listActivityQuery.parse(req.query)));
});

export default router;
