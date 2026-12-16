import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { ApiError } from '../utils/api-error';
import { isProd } from '../config/env';

export const notFound: RequestHandler = (req) => {
  throw ApiError.notFound(`Route ${req.method} ${req.path} not found`);
};

type HttpError = Error & { status?: number; statusCode?: number; expose?: boolean };

// Express 5 forwards rejected promises here automatically: no try/catch or asyncHandler needed.
export const errorHandler: ErrorRequestHandler = (err: HttpError, req, res, _next) => {
  // An error must never be cached, even on a public catalog route
  if (!res.headersSent) res.setHeader('Cache-Control', 'no-store');
  if (err instanceof ApiError) {
    if (err.retryAfter) res.setHeader('Retry-After', String(err.retryAfter));
    res.status(err.statusCode).json({ error: { message: err.message, details: err.details } });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({ error: { message: 'Validation failed', details: err.flatten().fieldErrors } });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: { message: 'Resource already exists' } });
      return;
    }
    // Still used by other records (a foreign key blocks the delete)
    if (err.code === 'P2003') {
      res.status(409).json({ error: { message: "This is still in use and can't be removed" } });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ error: { message: 'Resource not found' } });
      return;
    }
  }

  // Errors from body-parser etc. (invalid JSON = 400, body too large = 413)
  const status = err.status ?? err.statusCode;
  if (status && status >= 400 && status < 500 && err.expose) {
    res.status(status).json({ error: { message: err.message } });
    return;
  }

  req.log.error({ err }, 'Unhandled error');
  // Never leak internals (stack, SQL, paths) in production
  res.status(500).json({
    error: { message: 'Internal server error', ...(isProd ? {} : { stack: err.stack }) },
  });
};
