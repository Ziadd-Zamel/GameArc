import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { getOpenApiDocument } from './openapi';

/** Swagger UI. Mounted only outside production (see app.ts). */
const router = Router();

router.get('/openapi.json', (_req, res) => {
  res.json(getOpenApiDocument());
});

router.use(
  '/',
  swaggerUi.serve,
  swaggerUi.setup(undefined, { swaggerOptions: { url: '/docs/openapi.json' } }),
);

export default router;
