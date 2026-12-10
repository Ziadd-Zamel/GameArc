import { z } from 'zod';
import { isUploadPath } from '../uploads/uploads.service';
import { storeLink } from '../settings/settings.schema';

const imagePath = z.string().refine((v) => isUploadPath(v, 'slides'), 'Upload the image first');
const text = (max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? null : v),
    z.string().trim().max(max).nullable(),
  );

const fields = {
  imagePath,
  mobileImagePath: z.preprocess((v) => (v === '' ? null : v), imagePath.nullable()),
  titleEn: text(120),
  titleAr: text(120),
  subtitleEn: text(250),
  subtitleAr: text(250),
  buttonEn: text(40),
  buttonAr: text(40),
  linkUrl: z.preprocess((v) => (v === '' ? null : v), storeLink.nullable()),
  isActive: z.boolean(),
};

export const createSlideBody = z
  .object({
    ...fields,
    mobileImagePath: fields.mobileImagePath.default(null),
    titleEn: fields.titleEn.default(null),
    titleAr: fields.titleAr.default(null),
    subtitleEn: fields.subtitleEn.default(null),
    subtitleAr: fields.subtitleAr.default(null),
    buttonEn: fields.buttonEn.default(null),
    buttonAr: fields.buttonAr.default(null),
    linkUrl: fields.linkUrl.default(null),
    isActive: fields.isActive.default(true),
  })
  .strict();

export const updateSlideBody = z
  .object(fields)
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const sortSlidesBody = z.object({ ids: z.array(z.string().uuid()).min(1).max(100) }).strict();

export type CreateSlideBody = z.infer<typeof createSlideBody>;
export type UpdateSlideBody = z.infer<typeof updateSlideBody>;
