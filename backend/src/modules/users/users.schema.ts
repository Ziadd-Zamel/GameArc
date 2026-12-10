import { z } from 'zod';
import { Role } from '@prisma/client';
import { egyptMobileField, emailField, passwordField, phoneField, searchField } from '../../utils/validators';
import { paginationQuery } from '../../utils/pagination';

export const updateMeBody = z
  .object({
    name: z.string().trim().min(1).max(100),
    /** Customers sign up with an Egyptian mobile and keep one: it can change, not be removed. A new number is unverified */
    phone: egyptMobileField,
    /** One of the store's avatars (GET /store/avatars), or null for none */
    avatarId: z.string().uuid().nullable(),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const changePasswordBody = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: passwordField,
  })
  .strict();

export const createUserBody = z
  .object({
    email: emailField,
    phone: phoneField.optional(),
    password: passwordField,
    name: z.string().trim().min(1).max(100).optional(),
    zoneId: z.string().uuid().optional(),
    role: z.nativeEnum(Role).default(Role.USER),
    isActive: z.boolean().default(true),
  })
  .strict();

export const updateUserBody = z
  .object({
    email: emailField,
    phone: phoneField.nullable(),
    name: z.string().trim().min(1).max(100),
    zoneId: z.string().uuid().nullable(),
    role: z.nativeEnum(Role),
    isActive: z.boolean(),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const listUsersQuery = paginationQuery.extend({
  role: z.nativeEnum(Role).optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  zoneId: z.string().uuid().optional(),
  search: searchField.optional(),
});

export type UpdateMeBody = z.infer<typeof updateMeBody>;
export type CreateUserBody = z.infer<typeof createUserBody>;
export type UpdateUserBody = z.infer<typeof updateUserBody>;
export type ListUsersQuery = z.infer<typeof listUsersQuery>;
