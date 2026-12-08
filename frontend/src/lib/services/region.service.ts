"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  createRegionSchema,
  regionIdSchema,
  regionStatusSchema,
  updateRegionSchema,
} from "@/lib/schemas/region.schema";

export const createRegionService = adminAction(
  createRegionSchema,
  async (data) => api.post<Region>("/regions", { json: data }),
);

export const updateRegionService = adminAction(
  updateRegionSchema,
  async ({ id, ...data }) =>
    api.patch<Region>(`/regions/${id}`, { json: data }),
);

export const setRegionStatusService = adminAction(
  regionStatusSchema,
  async ({ id, isActive }) =>
    api.patch<Region>(`/regions/${id}`, { json: { isActive } }),
);

export const deleteRegionService = adminAction(regionIdSchema, async ({ id }) =>
  api.delete(`/regions/${id}`),
);
