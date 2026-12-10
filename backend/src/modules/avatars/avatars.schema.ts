import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { isUploadPath } from '../uploads/uploads.service';

const imagePath = z
  .string()
  .max(255)
  .refine((v) => isUploadPath(v, 'avatars'), 'Upload the image first');

export const createAvatarBody = z.object({ imagePath, isActive: z.boolean().default(true) }).strict();

export const updateAvatarBody = z
  .object({ imagePath, isActive: z.boolean() })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const listAvatarsQuery = paginationQuery.extend({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const sortAvatarsBody = z.object({ ids: z.array(z.string().uuid()).min(1).max(200) }).strict();

export type CreateAvatarBody = z.infer<typeof createAvatarBody>;
export type UpdateAvatarBody = z.infer<typeof updateAvatarBody>;
export type ListAvatarsQuery = z.infer<typeof listAvatarsQuery>;
