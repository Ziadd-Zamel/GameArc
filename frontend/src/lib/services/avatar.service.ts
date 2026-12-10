"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  avatarIdSchema,
  avatarImageSchema,
  createAvatarSchema,
  updateAvatarSchema,
} from "@/lib/schemas/avatar.schema";

export const createAvatarService = adminAction(
  createAvatarSchema,
  async (data) => api.post<Avatar>("/avatars", { json: data }),
);

export const updateAvatarService = adminAction(
  updateAvatarSchema,
  async ({ id, ...data }) =>
    api.patch<Avatar>(`/avatars/${id}`, { json: data }),
);

export const deleteAvatarService = adminAction(avatarIdSchema, async ({ id }) =>
  api.delete(`/avatars/${id}`),
);

export const uploadAvatarImageService = adminAction(
  avatarImageSchema,
  async ({ file }) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<UploadedImage>("/uploads/images/avatars", { body });
  },
);
