import "server-only";

import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/session";

type Options = {
  /**
   * Paths to revalidate on success. Leave it out to just re-render the current page, which is what
   * most dashboard actions need (their data is fetched with no-store).
   */
  revalidatePaths?: string[];
  /** A read (e.g. a search): nothing changed, so the page isn't refreshed */
  readOnly?: boolean;
};

type Context = { userId: string };

/**
 * Wraps a server action for the dashboard. Server actions are public POST endpoints, so every one:
 *   1. checks there is an admin session (the API checks the token again; this fails fast),
 *   2. validates its input with the Zod schema (never trust the client),
 *   3. runs the handler, which calls the API,
 *   4. refreshes the page data on success,
 * and returns an `ActionResult` instead of throwing, so the form can show the error.
 *
 *   // src/lib/services/customers.service.ts
 *   "use server";
 *   export const blockCustomerService = adminAction(customerIdSchema, ({ id }) =>
 *     api.patch<ApiUser>(`/users/${id}`, { json: { isActive: false } }));
 */
export function adminAction<S extends z.ZodType, T>(
  schema: S,
  handler: (input: z.output<S>, ctx: Context) => Promise<ApiResult<T>>,
  options: Options = {},
) {
  return async (input: z.input<S>): Promise<ServiceResult<T>> => {
    const session = await getAdminSession();
    if (!session) return { ok: false, status: 401, message: "Not signed in" };

    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors = z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[]
      >;
      return {
        ok: false,
        status: 400,
        message: "Validation failed",
        fieldErrors,
      };
    }

    const res = await handler(parsed.data, { userId: session.userId });
    if (!res.ok) return res;

    if (options.readOnly) {
      // Nothing to refresh
    } else if (options.revalidatePaths?.length) {
      for (const path of options.revalidatePaths) revalidatePath(path);
    } else {
      refresh();
    }

    return { ok: true, data: res.data };
  };
}
