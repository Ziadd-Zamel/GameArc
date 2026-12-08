import { createHash, randomBytes } from 'node:crypto';

/** Cryptographically random, URL-safe token (256 bits by default). */
export const generateToken = (bytes = 32) => randomBytes(bytes).toString('base64url');

/** Tokens are stored as SHA-256 hashes so a database leak does not leak usable tokens. */
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
