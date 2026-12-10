"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryState } from "nuqs";
import { useForm } from "react-hook-form";
import PageHeader from "@/components/shared/page-header";
import { zoneName } from "@/components/shared/zone-with-flag";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useRouter } from "@/i18n/navigation";
import { useZoneSchema, type ZoneFields } from "@/lib/schemas/zone.schema";
import { useCreateZone, useUpdateZone } from "../../../_hooks/use-zone";
import ZoneInfo from "./zone-info";
import { DASHBOARD_PATH } from "@/config/routes";

export default function ZoneForm({ zone }: { zone?: Zone }) {
  // Translation
  const t = useTranslations("Zones");
  const locale = useLocale();
  const router = useRouter();

  // View or edit (?mode=view comes from the list)
  const [mode, setMode] = useQueryState("mode");
  const isViewMode = Boolean(zone) && mode === "view";

  // Zone hooks
  const { isPending: isCreating, createZone } = useCreateZone();
  const { isPending: isUpdating, updateZone } = useUpdateZone();
  const isPending = isCreating || isUpdating;

  // Schema and form
  const zoneSchema = useZoneSchema();
  const form = useForm<ZoneFields>({
    resolver: zodResolver(zoneSchema),
    defaultValues: {
      nameEn: zone?.nameEn ?? "",
      nameAr: zone?.nameAr ?? "",
      code: zone?.code ?? "",
      dialCode: zone?.dialCode ?? "",
      currencyCode: zone?.currencyCode ?? "",
      currencyEn: zone?.currencyEn ?? "",
      currencyAr: zone?.currencyAr ?? "",
      isActive: zone?.isActive ?? true,
    },
  });

  // Submit
  function onSubmit(values: ZoneFields) {
    if (zone) updateZone({ id: zone.id, ...values });
    else createZone(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Header */}
        <PageHeader
          breadcrumbs={[
            { label: t("title"), href: `${DASHBOARD_PATH}/zones` },
            { label: zone ? zoneName(zone, locale) : t("add_zone") },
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
                  {zone ? t("save") : t("create")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="rounded-lg"
                  onClick={() => router.push(`${DASHBOARD_PATH}/zones`)}
                >
                  {t("cancel")}
                </Button>
              </>
            )
          }
        />

        {/* Zone info */}
        <ZoneInfo control={form.control} disabled={isViewMode} />
      </form>
    </Form>
  );
}
