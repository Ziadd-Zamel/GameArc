import type { RequestHandler } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env } from '../config/env';
import { can, type Permission } from '../config/roles';
import { runWithActor } from '../lib/activity';
import { ApiError } from '../utils/api-error';

const ROLES = new Set<string>(Object.values(Role));

/** The signed-in user from a Bearer token. Throws 401 when it is missing or not valid */
function readUser(header: string | undefined): { id: string; role: Role } {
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
  return { id: payload.sub, role: payload.role as Role };
}

/** Requires a valid access token. Sets req.user. */
export const authenticate: RequestHandler = (req, _res, next) => {
  req.user = readUser(req.headers.authorization);
  // The activity log knows who is acting for the rest of this request
  runWithActor({ actorId: req.user.id, ip: req.ip }, next);
};

/** Reads the access token when there is one; a missing or bad token just means a guest. Sets req.user */
export const optionalAuth: RequestHandler = (req, _res, next) => {
  let user: { id: string; role: Role } | undefined;
  try {
    user = req.headers.authorization ? readUser(req.headers.authorization) : undefined;
  } catch {
    user = undefined;
  }
  if (!user) return next();
  req.user = user;
  runWithActor({ actorId: user.id, ip: req.ip }, next);
};

/** Requires every listed permission. Use after `authenticate`. */
export const authorize =
  (...permissions: Permission[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw ApiError.unauthorized();
    if (!permissions.every((p) => can(req.user!.role, p))) throw ApiError.forbidden();
    next();
  };
