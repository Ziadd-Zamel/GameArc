import type { RequestHandler } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env } from '../config/env';
import { can, type Permission } from '../config/roles';
import { runWithActor } from '../lib/activity';
import { ApiError } from '../utils/api-error';

const ROLES = new Set<string>(Object.values(Role));

/** Requires a valid access token. Sets req.user. */
export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw ApiError.unauthorized('Missing bearer token');

  let payload: JwtPayload;
  try {
    // Pin the algorithm and issuer: blocks "alg: none" and algorithm-confusion attacks
    payload = jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET, {
      algorithms: ['HS256'],
      issuer: env.JWT_ISSUER,
    }) as JwtPayload;
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  if (typeof payload.sub !== 'string' || typeof payload.role !== 'string' || !ROLES.has(payload.role)) {
    throw ApiError.unauthorized('Invalid token payload');
  }

  req.user = { id: payload.sub, role: payload.role as Role };
  // The activity log knows who is acting for the rest of this request
  runWithActor({ actorId: payload.sub, ip: req.ip }, next);
};

/** Requires every listed permission. Use after `authenticate`. */
export const authorize =
  (...permissions: Permission[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw ApiError.unauthorized();
    if (!permissions.every((p) => can(req.user!.role, p))) throw ApiError.forbidden();
    next();
  };
