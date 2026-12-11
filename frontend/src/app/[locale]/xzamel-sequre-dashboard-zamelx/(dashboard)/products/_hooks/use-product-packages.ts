"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import {
  addProductRegionService,
  createPackageService,
  deletePackageService,
  removeProductRegionService,
  saveGroupsService,
  searchOffersService,
  setProductRegionImageService,
  sortPackagesService,
  togglePackageService,
  toggleProductRegionService,
  updatePackageService,
} from "@/lib/services/product-package.service";
import { callAction } from "@/lib/utils/call-action";

/**
 * One mutation with the dashboard's toasts. The services refresh the page data, so the
 * regions and packages on screen follow on their own.
 */
function useAction<I, O>(
  action: (input: I) => Promise<ServiceResult<O>>,
  success?: (input: I) => string,
  onDone?: () => void,
) {
  const router = useRouter();
  const { isPending, mutate, variables } = useMutation({
    mutationFn: async (input: I) => await callAction(action, input),
    onSuccess: (_data, input) => {
      if (success) toast.success(success(input));
      onDone?.();
    },
    onError: (error: Error) => {
      toast.error(error.message);
      // A failed reorder goes back to the saved order
      router.refresh();
    },
  });
  return { isPending, mutate, variables };
}

export function useProductRegionActions() {
  const t = useTranslations("Packages");

  const add = useAction(addProductRegionService, () => t("region_added"));
  const toggle = useAction(toggleProductRegionService, ({ isActive }) =>
    isActive ? t("region_on") : t("region_off"),
  );
  const remove = useAction(removeProductRegionService, () =>
    t("region_removed"),
  );
  const image = useAction(setProductRegionImageService, () =>
    t("region_image_saved"),
  );

  return { add, toggle, remove, image };
}

export function useSaveGroups(onSaved?: () => void) {
  const t = useTranslations("Packages");
  return useAction(saveGroupsService, () => t("groups_saved"), onSaved);
}

export function usePackageActions(onSaved?: () => void) {
  const t = useTranslations("Packages");

  const create = useAction(
    createPackageService,
    () => t("package_created"),
    onSaved,
  );
  const update = useAction(
    updatePackageService,
    () => t("package_updated"),
    onSaved,
  );
  const toggle = useAction(togglePackageService, ({ isActive }) =>
    isActive ? t("package_on") : t("package_off"),
  );
  const remove = useAction(deletePackageService, () => t("package_deleted"));
  const sort = useAction(sortPackagesService, () => t("order_saved"));

  return { create, update, toggle, remove, sort };
}

/** Searches provider items; throws the API's message */
export async function searchOffers(
  input: Parameters<typeof searchOffersService>[0],
) {
  return await callAction(searchOffersService, input);
}
