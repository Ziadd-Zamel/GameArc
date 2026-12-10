"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  createSlideSchema,
  slideIdSchema,
  slideImageSchema,
  sortSlidesSchema,
  storeContentSchema,
  updateSlideSchema,
} from "@/lib/schemas/store-content.schema";

/** Saves the store's announcement bar (part of the store settings) */
export const updateStoreContentService = adminAction(
  storeContentSchema,
  async (data) => api.put<StoreSettings>("/settings", { json: data }),
);

export const createSlideService = adminAction(createSlideSchema, async (data) =>
  api.post<HomeSlide>("/home-slides", { json: data }),
);

export const updateSlideService = adminAction(
  updateSlideSchema,
  async ({ id, ...data }) =>
    api.patch<HomeSlide>(`/home-slides/${id}`, { json: data }),
);

export const deleteSlideService = adminAction(slideIdSchema, async ({ id }) =>
  api.delete(`/home-slides/${id}`),
);

export const sortSlidesService = adminAction(sortSlidesSchema, async (data) =>
  api.put<HomeSlide[]>("/home-slides/sort", { json: data }),
);

/** Uploads a slide picture; the slide form then saves its path */
export const uploadSlideImageService = adminAction(
  slideImageSchema,
  async ({ file }) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<UploadedImage>("/uploads/images/slides", { body });
  },
);
