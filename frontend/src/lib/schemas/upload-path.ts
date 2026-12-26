import { z } from "zod";

/**
 * A picture the API stored: /uploads/products/<uuid>.webp, or /uploads/<environment>/products/<uuid>.webp when the
 * environment has a folder of its own in the bucket (R2_KEY_PREFIX: dev…). The API checks which folder is allowed.
 */
export const uploadPath = (folder: "products" | "categories") =>
  z
    .string()
    .regex(new RegExp(`^/uploads/(?:[a-z0-9][a-z0-9-]{0,30}/)?${folder}/[0-9a-f-]{36}\\.(jpg|png|webp)$`));
