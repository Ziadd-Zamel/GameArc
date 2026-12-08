import { z } from 'zod';
import { emailField, passwordField, phoneField } from '../../utils/validators';

// .strict() rejects unknown fields (blocks mass assignment, e.g. sending "role": "ADMIN")
export const registerBody = z
  .object({
    email: emailField,
    phone: phoneField.optional(),
    password: passwordField,
    name: z.string().trim().min(1).max(100).optional(),
  })
  .strict();

export const loginBody = z
  .object({
    email: emailField,
    password: z.string().min(1).max(128),
  })
  .strict();

const tokenField = z.string().min(1).max(200);

export const refreshTokenBody = z.object({ refreshToken: tokenField }).strict();
export const forgotPasswordBody = z.object({ email: emailField }).strict();
export const resetPasswordBody = z.object({ token: tokenField, password: passwordField }).strict();

export type RegisterBody = z.infer<typeof registerBody>;
export type LoginBody = z.infer<typeof loginBody>;
