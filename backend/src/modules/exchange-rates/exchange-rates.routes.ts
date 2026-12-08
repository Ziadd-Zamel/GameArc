import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import * as exchangeRates from './exchange-rates.controller';

const router = Router();

router.use(authenticate);

doc({
  method: 'get',
  path: '/exchange-rates',
  tag: 'Exchange rates',
  summary: 'Market rates per 1 USD (cached, refreshed daily at the source)',
  auth: true,
});
router.get('/', authorize('providers:read'), exchangeRates.get);

export default router;
