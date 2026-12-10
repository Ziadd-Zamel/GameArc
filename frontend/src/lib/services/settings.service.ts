"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import { storeSeoSchema } from "@/lib/schemas/seo.schema";
import { settingsSchema } from "@/lib/schemas/settings.schema";

export const updateSettingsService = adminAction(settingsSchema, async (data) =>
  api.put<StoreSettings>("/settings", { json: data }),
);

/** Saves the store page's (/store) search-engine title and description */
export const updateStoreSeoService = adminAction(storeSeoSchema, async (data) =>
  api.put<StoreSettings>("/settings", { json: data }),
);
