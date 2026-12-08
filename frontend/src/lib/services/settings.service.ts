"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import { settingsSchema } from "@/lib/schemas/settings.schema";

export const updateSettingsService = adminAction(settingsSchema, async (data) =>
  api.put<StoreSettings>("/settings", { json: data }),
);
