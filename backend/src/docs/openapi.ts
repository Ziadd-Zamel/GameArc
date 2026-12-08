import { OpenAPIRegistry, OpenApiGeneratorV3, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z, type AnyZodObject, type ZodTypeAny } from 'zod';

extendZodWithOpenApi(z);

/**
 * API docs are generated from the same Zod schemas used for validation,
 * so docs and validation can never drift apart.
 */
const registry = new OpenAPIRegistry();

registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

type DocDefinition = {
  method: 'get' | 'post' | 'patch' | 'put' | 'delete';
  /** Path relative to /api/v1, OpenAPI style: /users/{id} */
  path: string;
  tag: string;
  summary: string;
  auth?: boolean;
  body?: ZodTypeAny;
  query?: AnyZodObject;
  params?: AnyZodObject;
  /** Success status code (default 200) */
  status?: number;
};

/** Register an endpoint in the OpenAPI docs. Call it next to the route definition. */
export function doc(d: DocDefinition) {
  registry.registerPath({
    method: d.method,
    path: d.path,
    tags: [d.tag],
    summary: d.summary,
    ...(d.auth ? { security: [{ bearerAuth: [] }] } : {}),
    request: {
      ...(d.body ? { body: { content: { 'application/json': { schema: d.body } } } } : {}),
      ...(d.query ? { query: d.query } : {}),
      ...(d.params ? { params: d.params } : {}),
    },
    responses: {
      [d.status ?? 200]: { description: 'Success' },
      400: { description: 'Validation error' },
      ...(d.auth ? { 401: { description: 'Unauthorized' }, 403: { description: 'Forbidden' } } : {}),
      429: { description: 'Too many requests' },
    },
  });
}

let cached: ReturnType<OpenApiGeneratorV3['generateDocument']> | undefined;

export function getOpenApiDocument() {
  cached ??= new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: { title: 'API', version: '1.0.0' },
    servers: [{ url: '/api/v1' }],
  });
  return cached;
}
