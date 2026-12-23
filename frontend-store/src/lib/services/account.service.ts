"use server";

import { endSession, rememberShopper } from "@/lib/auth/session";
import { api } from "@/lib/connection/api-client";
import { storeAction } from "@/lib/connection/store-action";
import { changePasswordSchema, updateMeSchema } from "@/lib/schemas/account.schema";

/** The signed-in customer's profile. (Reading it: getSessionService, or getMe() in a Server Component) */

/** Name, phone (a new one is unverified) or avatar */
export const updateMeService = storeAction(
  updateMeSchema,
  async (data, ctx) => {
    const res = await api.patch<Customer>("/users/me", { json: data, ...ctx.auth });
    if (res.ok) await rememberShopper(res.data);
    return res;
  },
  { auth: "required" },
);

/** Changes the password. The API then ends every session, this one too: the customer logs in again */
export const changePasswordService = storeAction(
  changePasswordSchema,
  async (data, ctx) => {
    const res = await api.post("/users/me/password", { json: data, ...ctx.auth });
    if (res.ok) await endSession();
    return res;
  },
  { auth: "required" },
);
