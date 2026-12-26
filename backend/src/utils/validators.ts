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

/**
 * An Egyptian mobile (010, 011, 012, 015), typed any usual way: 01012345678, 1012345678, +201012345678 or
 * 00201012345678, spaces and dashes allowed. Always comes out as +201012345678.
 */
export const egyptMobileField = z
  .string()
  .trim()
  .max(20)
  .transform((v) => {
    let d = v.replace(/[\s-]/g, '').replace(/^\+/, '').replace(/^00/, '');
    if (d.startsWith('20') && d.length === 12) d = d.slice(2);
    if (d.startsWith('0')) d = d.slice(1);
    return `+20${d}`;
  })
  .refine((v) => /^\+201[0125]\d{8}$/.test(v), 'Enter an Egyptian mobile number, e.g. 01012345678');

/** Money: up to 2 decimals */
export const moneyField = z.number().min(0).max(1_000_000).multipleOf(0.01);

export const idParams = z.object({ id: z.string().uuid() });

export const searchField = z.string().trim().min(1).max(100);
