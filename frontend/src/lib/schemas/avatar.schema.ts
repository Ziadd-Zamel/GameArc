import { useTranslations } from "next-intl";
import { z } from "zod";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/schemas/category.schema";

// --- Form ---

export const useAvatarSchema = () => {
  const t = useTranslations("Avatars.validation");
  return z.object({
    image: z
      .object({ path: z.string(), url: z.string() })
      .nullable()
      .refine((v) => v !== null, { message: t("image_required") }),
    isActive: z.boolean(),
  });
};
export type AvatarFields = z.input<ReturnType<typeof useAvatarSchema>>;

// --- Services ---

const uploadPath = z.string().max(255);
export const createAvatarSchema = z.object({
  imagePath: uploadPath,
  isActive: z.boolean(),
});
export const updateAvatarSchema = z.object({
  id: z.uuid(),
  imagePath: uploadPath.optional(),
  isActive: z.boolean().optional(),
});
export const avatarIdSchema = z.object({ id: z.uuid() });
export const avatarImageSchema = z.object({
  file: z
    .instanceof(File)
    .refine((f) => f.size > 0 && f.size <= MAX_IMAGE_BYTES)
    .refine((f) => IMAGE_TYPES.includes(f.type)),
});
