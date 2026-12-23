import type { ReactNode } from "react";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

import { getMe } from "@/lib/api/user.api";
import { hasSession } from "@/lib/auth/session";
import { queryKeys } from "@/lib/query/keys";
import catchError from "@/lib/utils/catch-error";

/*
 * For pages made per request (checkout, account, order): the customer is read on the server, so useSession() has them
 * from the first paint. When they can't be read, the browser asks as usual.
 */
export default async function SessionBoundary({ children }: { children: ReactNode }) {
  const client = new QueryClient();
  if (await hasSession()) {
    const [user] = await catchError(() => getMe());
    if (user) client.setQueryData(queryKeys.session, user);
  } else {
    client.setQueryData(queryKeys.session, null);
  }
  return <HydrationBoundary state={dehydrate(client)}>{children}</HydrationBoundary>;
}
