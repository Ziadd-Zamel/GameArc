"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import {
  setLowBalanceAlertService,
  setProviderActiveService,
  syncProviderService,
} from "@/lib/services/provider.service";
import { markSyncStartedHere } from "../_components/sync-poller";
import { callAction } from "@/lib/utils/call-action";

export function useSyncProvider() {
  const t = useTranslations("Providers");

  const { isPending, mutate } = useMutation({
    mutationFn: async (id: string) => await callAction(syncProviderService, { id }),

    // The service refreshes the page, which then shows the sync as running; this tab follows it to the end
    onSuccess: (_provider, id) => {
      markSyncStartedHere(id);
      toast.success(t("sync_started"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, syncProvider: mutate };
}

export function useSetLowBalanceAlert({ onSuccess }: { onSuccess?: () => void } = {}) {
  const t = useTranslations("Providers");

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: { id: string; lowBalanceAlert: number | null }) =>
      await callAction(setLowBalanceAlertService, values),

    // The service refreshes the page, so the card picks up the new limit
    onSuccess: () => {
      toast.success(t("alert_saved"));
      onSuccess?.();
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, setLowBalanceAlert: mutate };
}

export function useSetProviderActive() {
  const t = useTranslations("Providers");

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: { id: string; isActive: boolean }) =>
      await callAction(setProviderActiveService, values),

    // The service refreshes the page, which then shows the new state
    onSuccess: (_provider, { isActive }) => {
      toast.success(isActive ? t("turned_on") : t("turned_off"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, setProviderActive: mutate };
}
