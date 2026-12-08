import { getSession } from "next-auth/react";
import { unwrap } from "@/lib/utils/service-error";

/**
 * Runs a dashboard server action and returns its data, or throws a ServiceError (see `unwrap`).
 *
 * The access token lives 15 minutes and the SessionProvider renews it in the background, but a tab
 * that slept or sat hidden can fire an action before that happens, and the API answers 401. Then we
 * ask NextAuth for the session (its jwt callback renews the token and rewrites the cookie) and try
 * the action once more, so the admin never sees "Invalid or expired token" for a routine click.
 */
export async function callAction<I, T>(
  action: (input: I) => Promise<ServiceResult<T>>,
  input: I,
): Promise<T> {
  let result = await action(input);
  if (!result.ok && result.status === 401) {
    const session = await getSession();
    if (session && !session.error) result = await action(input);
  }
  return unwrap(result);
}
