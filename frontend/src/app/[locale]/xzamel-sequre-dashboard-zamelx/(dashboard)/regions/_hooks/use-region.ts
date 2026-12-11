"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import type { RegionFields } from "@/lib/schemas/region.schema";
import {
  createRegionService,
  deleteRegionService,
  setRegionStatusService,
  updateRegionService,
} from "@/lib/services/region.service";
import { callAction } from "@/lib/utils/call-action";
import { DASHBOARD_PATH } from "@/config/routes";

// Create region
export function useCreateRegion() {
  const t = useTranslations("Regions");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: RegionFields) =>
      await callAction(createRegionService, values),

    onSuccess: () => {
      toast.success(t("created"));
      router.push(`${DASHBOARD_PATH}/regions`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, createRegion: mutate };
}

// Update region
export function useUpdateRegion() {
  const t = useTranslations("Regions");
  const router = useRouter();

  const { isPending, mutate } = useMutation({
    mutationFn: async (values: RegionFields & { id: string }) =>
      await callAction(updateRegionService, values),

    onSuccess: () => {
      toast.success(t("updated"));
      router.push(`${DASHBOARD_PATH}/regions`);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, updateRegion: mutate };
}

// Activate / deactivate region
export function useSetRegionStatus() {
  const t = useTranslations("Regions");

  const { isPending, mutate } = useMutation({
    mutationFn: async (params: { id: string; isActive: boolean }) =>
      await callAction(setRegionStatusService, params),

    // The service refreshes the page data, so the row updates on its own
    onSuccess: (region) => {
      toast.success(region.isActive ? t("activated") : t("deactivated"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, setRegionStatus: mutate };
}

// Delete region
export function useDeleteRegion() {
  const t = useTranslations("Regions");

  const { isPending, mutate } = useMutation({
    mutationFn: async (id: string) => await callAction(deleteRegionService, { id }),

    onSuccess: () => {
      toast.success(t("deleted"));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { isPending, deleteRegion: mutate };
}
