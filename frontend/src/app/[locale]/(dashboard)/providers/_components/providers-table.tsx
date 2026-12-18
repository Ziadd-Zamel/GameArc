"use client";

import { Eye } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import SyncPoller from "./sync-poller";
import SyncProviderButton from "./sync-provider-button";
import SyncStatusBadge from "./sync-status-badge";

const PROVIDERS_COLUMNS = [
  { headName: "Providers.provider", className: "text-start" },
  { headName: "Providers.connection" },
  { headName: "Providers.topups" },
  { headName: "Providers.gift_cards" },
  { headName: "Providers.linked_packages" },
  { headName: "Providers.last_sync" },
  { headName: "Providers.sync_state" },
  { headName: "Providers.actions", className: "w-[180px]" },
];

export default function ProvidersTable({ providers }: { providers: Provider[] }) {
  // Translation
  const t = useTranslations("Providers");
  const format = useFormatter();
  const router = useRouter();

  return (
    <div className="relative">
      <SyncPoller providers={providers.map((p) => ({ id: p.id, running: p.syncStatus === "RUNNING" }))} />

      <PageHeader title={t("title")} description={t("description")} />

      <div className="mt-4">
        <TableBuilder<Provider>
          tableHeadNames={PROVIDERS_COLUMNS}
          tableData={providers}
          renderRow={(provider) => (
            <TableRow
              key={provider.id}
              className="cursor-pointer"
              onClick={() => router.push(`/providers/${provider.id}`)}
            >
              <TableCell className="text-start">
                <div className="flex flex-col items-start gap-0.5">
                  <span className="flex items-center gap-2 font-semibold text-strong">
                    {provider.name}
                    {!provider.isActive ? (
                      <span className="rounded-md bg-error/10 px-1.5 py-0.5 text-xs font-semibold text-error">
                        {t("status_off")}
                      </span>
                    ) : null}
                  </span>
                  <span className="text-xs text-weaker" dir="ltr">
                    {provider.apiBaseUrl}
                  </span>
                </div>
              </TableCell>

              <TableCell>
                <div className="flex justify-center">
                  {provider.isConfigured ? (
                    <Badge variant="success" tone="subtle" shape="rounded">
                      {t("configured")}
                    </Badge>
                  ) : (
                    <Badge variant="warning" tone="subtle" shape="rounded">
                      {t("not_configured")}
                    </Badge>
                  )}
                </div>
              </TableCell>

              <TableCell>{format.number(provider.topupsCount)}</TableCell>

              <TableCell>{format.number(provider.giftCardsCount)}</TableCell>

              <TableCell className="font-semibold text-strong">
                {format.number(provider.packagesCount)}
              </TableCell>

              <TableCell>
                {provider.lastSyncedAt
                  ? format.dateTime(new Date(provider.lastSyncedAt), {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "—"}
              </TableCell>

              <TableCell>
                <div className="flex flex-col items-center gap-1">
                  <SyncStatusBadge provider={provider} />
                  {provider.syncStatus === "FAILED" && provider.lastSyncError ? (
                    <span
                      className="max-w-[220px] truncate text-xs text-error"
                      title={provider.lastSyncError}
                    >
                      {provider.lastSyncError}
                    </span>
                  ) : null}
                </div>
              </TableCell>

              <TableCell onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-center gap-2">
                  <SyncProviderButton provider={provider} />
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg"
                    aria-label={t("view")}
                    asChild
                  >
                    <Link href={`/providers/${provider.id}`}>
                      <Eye className="size-4" />
                    </Link>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )}
        />
      </div>
    </div>
  );
}
