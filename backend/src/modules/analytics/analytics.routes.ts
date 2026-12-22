import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { eventsDailyLimiter, eventsLimiter } from '../../middlewares/rate-limit';
import { publicCache, storeOnly } from '../../middlewares/security';
import { idParams } from '../../utils/validators';
import * as analytics from './analytics.controller';
import {
  createPixelBody,
  productsStatsQuery,
  rangeQuery,
  sessionParams,
  sessionsQuery,
  updatePixelBody,
  visitorEventsBody,
} from './analytics.schema';

/** Public, for the store: the pixels to load and the anonymous visitor events. Mounted at /store */
export const storeTrackingRoutes = Router();

doc({
  method: 'get',
  path: '/store/tracking',
  tag: 'Store',
  summary: 'Active ad and analytics pixels and the pages they run on',
});
storeTrackingRoutes.get('/tracking', publicCache, analytics.storePixels);

doc({
  method: 'post',
  path: '/store/events',
  tag: 'Store',
  summary: 'Anonymous visitor events (page views, product views, package picks, checkout starts)',
  body: visitorEventsBody,
});
storeTrackingRoutes.post('/events', storeOnly, eventsLimiter, eventsDailyLimiter, analytics.storeEvents);

/** The dashboard's reports. Mounted at /analytics */
const router = Router();
const tag = 'Analytics';
router.use(authenticate, authorize('analytics:read'));

doc({
  method: 'get',
  path: '/analytics/overview',
  tag,
  summary: 'Visits, funnel, sources and sales for a date range',
  auth: true,
  query: rangeQuery,
});
router.get('/overview', analytics.overview);

doc({
  method: 'get',
  path: '/analytics/products',
  tag,
  summary: 'Visits and sales per product',
  auth: true,
  query: productsStatsQuery,
});
router.get('/products', analytics.products);

doc({
  method: 'get',
  path: '/analytics/products/{id}',
  tag,
  summary: "One product's visits, packages and sources",
  auth: true,
  params: idParams,
  query: rangeQuery,
});
router.get('/products/:id', analytics.product);

doc({
  method: 'get',
  path: '/analytics/sessions',
  tag,
  summary: 'Store visits, newest first',
  auth: true,
  query: sessionsQuery,
});
router.get('/sessions', analytics.sessions);

doc({
  method: 'get',
  path: '/analytics/sessions/{sessionId}',
  tag,
  summary: "One visit's path through the store",
  auth: true,
  params: sessionParams,
});
router.get('/sessions/:sessionId', analytics.session);

export default router;

/** Pixels: read with analytics, changed with settings. Mounted at /tracking-pixels */
export const pixelRoutes = Router();
const pixelTag = 'Tracking pixels';
pixelRoutes.use(authenticate);

doc({
  method: 'get',
  path: '/tracking-pixels',
  tag: pixelTag,
  summary: 'Ad and analytics pixels (tokens never returned)',
  auth: true,
});
pixelRoutes.get('/', authorize('analytics:read'), analytics.listPixels);

doc({
  method: 'post',
  path: '/tracking-pixels',
  tag: pixelTag,
  summary: 'Add a pixel',
  auth: true,
  body: createPixelBody,
});
pixelRoutes.post('/', authorize('settings:write'), analytics.createPixel);

doc({
  method: 'patch',
  path: '/tracking-pixels/{id}',
  tag: pixelTag,
  summary: 'Change a pixel (only the fields sent)',
  auth: true,
  params: idParams,
  body: updatePixelBody,
});
pixelRoutes.patch('/:id', authorize('settings:write'), analytics.updatePixel);

doc({
  method: 'delete',
  path: '/tracking-pixels/{id}',
  tag: pixelTag,
  summary: 'Delete a pixel',
  auth: true,
  params: idParams,
});
pixelRoutes.delete('/:id', authorize('settings:write'), analytics.removePixel);
