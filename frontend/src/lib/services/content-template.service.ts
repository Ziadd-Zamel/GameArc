"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  createTemplateSchema,
  listTemplatesSchema,
  templateIdSchema,
} from "@/lib/schemas/content-template.schema";

// Templates are read and changed from inside the product form: none of these refresh the page,
// so the admin's unsaved product changes stay as they are

export const listTemplatesService = adminAction(
  listTemplatesSchema,
  async ({ kind }) =>
    api.get<ContentTemplate[]>("/content-templates", { query: { kind } }),
  { readOnly: true },
);

export const createTemplateService = adminAction(
  createTemplateSchema,
  async (data) =>
    api.post<ContentTemplate>("/content-templates", { json: data }),
  { readOnly: true },
);

export const deleteTemplateService = adminAction(
  templateIdSchema,
  async ({ id }) => api.delete(`/content-templates/${id}`),
  { readOnly: true },
);
