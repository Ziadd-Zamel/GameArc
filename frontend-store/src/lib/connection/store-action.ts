import "server-only";

import { z } from "zod";
import { hasSession, renewSession } from "@/lib/auth/session";
import { failure } from "@/lib/errors/failure";

type AuthMode = false | "optional" | "required";

/** Pass `ctx.auth` to api calls: it carries the auth mode and, after a renewal, the fresh token */
export type ActionContext = { auth: { auth: AuthMode; token?: string } };

type Options = {
  /**
   * false: a public call (sign-up, login, player check). "required": a customer call; fails with 401 when there is
   * no session. "optional": sends the token when signed in. Default false.
   */
  auth?: AuthMode;
};

/**
 * Wraps a store server action. Server actions are public POST endpoints, so every one:
 *   1. validates its input with the Zod schema (never trust the browser),
 *   2. checks there is a session when the action needs one,
 *   3. runs the handler (which calls the API),
 *   4. on a 401, renews the session once from the refresh cookie and runs the handler again,
 *   5. turns anything unexpected into a failure,
 * and returns a `ServiceResult` instead of throwing, so the UI decides what to show.
 *
 *   // src/lib/services/order.service.ts
 *   "use server";
 *   export const cancelOrderService = storeAction(orderIdSchema, ({ id }, ctx) =>
 *     api.post<MyOrder>(`/orders/me/${id}/cancel`, { ...ctx.auth }), { auth: "required" });
 */
export function storeAction<S extends z.ZodType, T>(
  schema: S,
  handler: (input: z.output<S>, ctx: ActionContext) => Promise<ApiResult<T>>,
  options: Options = {},
) {
  const mode = options.auth ?? false;

  return async (input: z.input<S>): Promise<ServiceResult<T>> => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors = z.flattenError(parsed.error).fieldErrors as Record<string, string[]>;
      return failure(400, "Validation failed", { fieldErrors });
    }

    if (mode === "required" && !(await hasSession())) return failure(401, "Not signed in");

    try {
      let res = await handler(parsed.data, { auth: { auth: mode } });

      // The access token expired between the proxy's check and this call: renew once and try again
      if (!res.ok && res.status === 401 && mode && (await hasSession())) {
        const token = await renewSession();
        if (token) res = await handler(parsed.data, { auth: { auth: mode, token } });
      }

      if (!res.ok) return res;
      return { ok: true, data: res.data };
    } catch (error) {
      console.error("[store action] unexpected error", error);
      return failure(500, "Unexpected error", { kind: "server" });
    }
  };
}

/** For actions with no input */
export const noInput = z.object({}).strict().optional();
