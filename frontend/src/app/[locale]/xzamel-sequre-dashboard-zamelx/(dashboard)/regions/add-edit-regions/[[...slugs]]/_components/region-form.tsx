"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryState } from "nuqs";
import { useForm } from "react-hook-form";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useRouter } from "@/i18n/navigation";
import {
  type RegionFields,
  useRegionSchema,
} from "@/lib/schemas/region.schema";
import { useCreateRegion, useUpdateRegion } from "../../../_hooks/use-region";
import { regionName } from "../../../_components/region-flag";
import RegionInfo from "./region-info";
import { DASHBOARD_PATH } from "@/config/routes";

export default function RegionForm({ region }: { region?: Region }) {
  // Translation
  const t = useTranslations("Regions");
  const locale = useLocale();
  const router = useRouter();

  // View or edit (?mode=view comes from the list)
  const [mode, setMode] = useQueryState("mode");
  const isViewMode = Boolean(region) && mode === "view";

  // Region hooks
  const { isPending: isCreating, createRegion } = useCreateRegion();
  const { isPending: isUpdating, updateRegion } = useUpdateRegion();
  const isPending = isCreating || isUpdating;

  // Schema and form
  const regionSchema = useRegionSchema();
  const form = useForm<RegionFields>({
    resolver: zodResolver(regionSchema),
    defaultValues: {
      code: region?.code ?? "",
      nameEn: region?.nameEn ?? "",
      nameAr: region?.nameAr ?? "",
      isActive: region?.isActive ?? true,
    },
  });

  // Submit
  function onSubmit(values: RegionFields) {
    if (region) updateRegion({ id: region.id, ...values });
    else createRegion(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Header */}
        <PageHeader
          breadcrumbs={[
            { label: t("title"), href: `${DASHBOARD_PATH}/regions` },
            { label: region ? regionName(region, locale) : t("add_region") },
          ]}
          action={
            isViewMode ? (
              <Button
                type="button"
                size="lg"
                className="rounded-lg"
                onClick={(e) => {
                  // Defer so this click doesn't land on the Save button that replaces it
                  e.preventDefault();
                  window.setTimeout(() => void setMode(null), 0);
                }}
              >
                <Pencil className="size-4" />
                {t("edit")}
              </Button>
            ) : (
              <>
                <Button
                  type="submit"
                  disabled={isPending}
                  size="lg"
                  className="rounded-lg"
                >
                  {isPending && <Loader2 className="size-4 animate-spin" />}
                  {region ? t("save") : t("create")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="rounded-lg"
                  onClick={() => router.push(`${DASHBOARD_PATH}/regions`)}
                >
                  {t("cancel")}
                </Button>
              </>
            )
          }
        />

        {/* Region info */}
        <RegionInfo form={form} disabled={isViewMode} />
      </form>
    </Form>
  );
}
