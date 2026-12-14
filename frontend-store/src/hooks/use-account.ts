"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import type { ChangePasswordInput, UpdateMeInput } from "@/lib/schemas/account.schema";
import { changePasswordService, updateMeService } from "@/lib/services/account.service";
import { getAvatarsService } from "@/lib/services/catalog.service";
import { callAction } from "@/lib/utils/call-action";

/** The profile. The customer themself: useSession() */

export function useUpdateMe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateMeInput) => callAction(updateMeService, input),
    onSuccess: (user) => qc.setQueryData(queryKeys.session, user),
  });
}

/** Every session ends after a password change: the customer logs in again with the new password */
export function useChangePassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => callAction(changePasswordService, input),
    onSuccess: () => {
      qc.setQueryData(queryKeys.session, null);
      qc.removeQueries({ queryKey: queryKeys.orders.all });
    },
  });
}

/** The avatars a customer can pick */
export function useAvatars() {
  return useQuery({
    queryKey: queryKeys.catalog.avatars,
    queryFn: () => callAction(getAvatarsService, undefined),
    staleTime: 10 * 60_000,
  });
}
