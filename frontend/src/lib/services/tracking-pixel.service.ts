"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  createTrackingPixelSchema,
  trackingPixelIdSchema,
  updateTrackingPixelSchema,
} from "@/lib/schemas/tracking-pixel.schema";

export const createTrackingPixelService = adminAction(createTrackingPixelSchema, async (data) =>
  api.post<TrackingPixel>("/tracking-pixels", { json: data }),
);

export const updateTrackingPixelService = adminAction(updateTrackingPixelSchema, async ({ id, ...data }) =>
  api.patch<TrackingPixel>(`/tracking-pixels/${id}`, { json: data }),
);

export const deleteTrackingPixelService = adminAction(trackingPixelIdSchema, async ({ id }) =>
  api.delete(`/tracking-pixels/${id}`),
);
