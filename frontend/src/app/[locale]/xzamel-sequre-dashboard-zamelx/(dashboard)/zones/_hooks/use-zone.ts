"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import type { ZoneFields } from "@/lib/schemas/zone.schema";
import {
  createZoneService,
  deleteZoneService,
  setZoneStatusService,
  updateZoneService,
} from "@/lib/services/zone.service";
import { callAction } from "@/lib/utils/call-action";
import { DASHBOARD_PATH } from "@/config/routes";

// Create zone
export function useCreateZone() {
  const t = useTranslations("Zones");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: ZoneFields) =>
      await callAction(createZoneService, values),

    onSuccess: () => {
      toast.success(t("created"));
      router.push(`${DASHBOARD_PATH}/zones`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, createZone: mutate };
}

// Update zone
export function useUpdateZone() {
  const t = useTranslations("Zones");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: ZoneFields & { id: string }) =>
      await callAction(updateZoneService, values),

    onSuccess: () => {
      toast.success(t("updated"));
      router.push(`${DASHBOARD_PATH}/zones`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, updateZone: mutate };
}

// Activate / deactivate zone
export function useSetZoneStatus() {
  const t = useTranslations("Zones");

  const { isPending, mutate } = useMutation({
    mutationFn: async (params: { id: string; isActive: boolean }) =>
      await callAction(setZoneStatusService, params),

    // The service refreshes the page data, so the row updates on its own
    onSuccess: (zone) => {
      toast.success(zone.isActive ? t("activated") : t("deactivated"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, setZoneStatus: mutate };
}

// Delete zone
export function useDeleteZone() {
  const t = useTranslations("Zones");

  const { isPending, mutate } = useMutation({
    mutationFn: async (id: string) => await callAction(deleteZoneService, { id }),

    onSuccess: () => {
      toast.success(t("deleted"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, deleteZone: mutate };
}
