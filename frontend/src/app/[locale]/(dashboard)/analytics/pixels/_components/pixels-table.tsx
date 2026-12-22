"use client";

import { Globe, KeyRound, Lock, Pencil, Plus, Radar, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import CopyButton from "@/components/shared/copy-button";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import EmptyState from "@/components/shared/empty-state";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { TableCell, TableRow } from "@/components/ui/table";
import { PIXEL_PLATFORM_RULES } from "@/lib/schemas/tracking-pixel.schema";
import { useAnalyticsFormat } from "../../_lib/use-analytics-format";
import { useTrackingPixelActions } from "../_hooks/use-pixels";
import PixelDialog from "./pixel-dialog";
import { PlatformIcon } from "./platform-icon";

const COLUMNS = [
  { headName: "Analytics.pixel", className: "text-start" },
  { headName: "Analytics.pixel_id" },
  { headName: "Analytics.scope" },
  { headName: "Analytics.server_token" },
  { headName: "Analytics.active" },
  { headName: "Analytics.actions", className: "w-[120px]" },
];

interface PixelsTableProps {
  pixels: TrackingPixel[];
  pathOptions: PixelPathOption[];
  canEdit: boolean;
}

export default function PixelsTable({ pixels, pathOptions, canEdit }: PixelsTableProps) {
  // Translation
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();

  // Row actions hook
  const { remove, toggle } = useTrackingPixelActions();

  const byPath = new Map(pathOptions.map((o) => [o.path, o]));
  const pathLabel = (path: string) => {
    const option = byPath.get(path);
    return option ? f.nameOf(option) : path;
  };

  const addButton = canEdit ? (
    <PixelDialog pathOptions={pathOptions}>
      <Button size="md" className="rounded-lg">
        <Plus className="size-5" />
        {t("add_pixel")}
      </Button>
    </PixelDialog>
  ) : null;

  return (
    <div className="relative flex flex-col gap-4">
      <PageHeader title={t("pixels_title")} description={t("pixels_description")} action={addButton} />

      {!canEdit ? (
        <p className="flex items-center gap-2 rounded-xl bg-warning-weakest px-4 py-3 text-sm text-warning">
          <Lock className="size-4 shrink-0" />
          {t("pixels_read_only")}
        </p>
      ) : null}

      {pixels.length === 0 ? (
        <EmptyState
          icon={Radar}
          title={t("pixels_empty_title")}
          description={t("pixels_empty_description")}
          action={addButton}
        />
      ) : (
        <TableBuilder<TrackingPixel>
          tableHeadNames={COLUMNS}
          tableData={pixels}
          renderRow={(pixel) => {
            const rules = PIXEL_PLATFORM_RULES[pixel.platform];
            return (
              <TableRow key={pixel.id}>
                <TableCell className="text-start">
                  <div className="flex min-w-48 items-center gap-3">
                    <PlatformIcon platform={pixel.platform} />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-semibold text-strong">{pixel.name}</span>
                      <span className="text-xs text-weaker">{t(`platform.${pixel.platform}`)}</span>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center justify-center gap-1">
                    <span dir="ltr" className="font-mono text-sm text-strong">
                      {pixel.pixelId}
                    </span>
                    <CopyButton value={pixel.pixelId} />
                  </div>
                  {pixel.conversionLabel ? (
                    <span dir="ltr" className="block text-xs text-weaker">
                      {pixel.conversionLabel}
                    </span>
                  ) : null}
                </TableCell>

                <TableCell>
                  {pixel.scope === "ALL" ? (
                    <div className="flex justify-center">
                      <Badge variant="info" tone="subtle" shape="rounded" className="gap-1">
                        <Globe className="size-3.5" />
                        {t("scope_all")}
                      </Badge>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <Badge variant="secondary" tone="subtle" shape="rounded">
                        {t("scope_pages_count", { count: pixel.paths.length })}
                      </Badge>
                      <span className="max-w-56 truncate text-xs text-weaker" title={pixel.paths.join("\n")}>
                        {pixel.paths
                          .slice(0, 2)
                          .map(pathLabel)
                          .join(f.locale === "ar" ? "، " : ", ")}
                        {pixel.paths.length > 2 ? " …" : ""}
                      </span>
                    </div>
                  )}
                </TableCell>

                <TableCell>
                  <div className="flex justify-center">
                    {!rules.serverToken ? (
                      <span className="text-xs text-weaker">{t("token_not_used")}</span>
                    ) : pixel.hasServerToken ? (
                      <Badge variant="success" tone="subtle" shape="rounded" className="gap-1">
                        <KeyRound className="size-3.5" />
                        {t("token_set")}
                      </Badge>
                    ) : (
                      <Badge variant="neutral" tone="subtle" shape="rounded">
                        {t("token_not_set")}
                      </Badge>
                    )}
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex justify-center">
                    <Switch
                      checked={pixel.isActive}
                      disabled={!canEdit || toggle.isPending}
                      onCheckedChange={(isActive) => toggle.mutate({ id: pixel.id, isActive })}
                      aria-label={t("active")}
                    />
                  </div>
                </TableCell>

                <TableCell>
                  {canEdit ? (
                    <div className="flex justify-center gap-1">
                      <PixelDialog pixel={pixel} pathOptions={pathOptions}>
                        <Button
                          variant="ghost"
                          size="icon-md"
                          className="rounded-lg"
                          aria-label={t("edit_pixel")}
                        >
                          <Pencil className="size-4" />
                        </Button>
                      </PixelDialog>
                      <DeleteConfirmAlert
                        title={t("delete_pixel_title")}
                        description={t("delete_pixel_description", { name: pixel.name })}
                        confirmLabel={t("delete")}
                        cancelLabel={t("cancel")}
                        onConfirm={() => remove.mutate(pixel.id)}
                        isPending={remove.isPending}
                      >
                        <Button
                          variant="ghost"
                          size="icon-md"
                          className="rounded-lg text-red"
                          aria-label={t("delete")}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </DeleteConfirmAlert>
                    </div>
                  ) : (
                    <span className="text-weaker">—</span>
                  )}
                </TableCell>
              </TableRow>
            );
          }}
        />
      )}

      <p className="text-xs leading-5 text-weaker">{t("pixels_consent_note")}</p>
    </div>
  );
}
