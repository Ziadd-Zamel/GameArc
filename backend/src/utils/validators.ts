import { z } from 'zod';

/** Shared field validators. Reuse these instead of redefining rules per module. */
export const emailField = z.string().trim().toLowerCase().email().max(254);

export const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters');

/** E.164: + then country code and number, no spaces (e.g. +966501234567). */
export const phoneField = z
  .string()
  .trim()
  .regex(/^\+[1-9]\d{7,14}$/, 'Phone must be in international format, e.g. +966501234567');

export const idParams = z.object({ id: z.string().uuid() });

export const searchField = z.string().trim().min(1).max(100);
