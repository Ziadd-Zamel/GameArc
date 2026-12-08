"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  createZoneSchema,
  updateZoneSchema,
  zoneIdSchema,
  zoneStatusSchema,
} from "@/lib/schemas/zone.schema";

export const createZoneService = adminAction(createZoneSchema, async (data) =>
  api.post<Zone>("/zones", { json: data }),
);

export const updateZoneService = adminAction(
  updateZoneSchema,
  async ({ id, ...data }) => api.patch<Zone>(`/zones/${id}`, { json: data }),
);

export const setZoneStatusService = adminAction(
  zoneStatusSchema,
  async ({ id, isActive }) =>
    api.patch<Zone>(`/zones/${id}`, { json: { isActive } }),
);

// The API refuses to delete a zone that still has customers
export const deleteZoneService = adminAction(zoneIdSchema, async ({ id }) =>
  api.delete(`/zones/${id}`),
);
