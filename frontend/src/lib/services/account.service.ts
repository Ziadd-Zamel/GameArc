"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import { changePasswordSchema } from "@/lib/schemas/password.schema";

/** Ends every session of the account, this one included. Read only: the page is left right after, not refreshed */
export const changePasswordService = adminAction(
  changePasswordSchema,
  async (data) => api.post<void>("/users/me/password", { json: data }),
  { readOnly: true },
);
