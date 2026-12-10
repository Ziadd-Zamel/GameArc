"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

const VARIANTS = {
  IDLE: "success",
  RUNNING: "secondary",
  FAILED: "error",
} as const;

export default function SyncStatusBadge({ provider }: { provider: Provider }) {
  const t = useTranslations("Providers");

  // Never synced yet: nothing went wrong, there's just no data
  if (provider.syncStatus === "IDLE" && !provider.lastSyncedAt) {
    return (
      <Badge variant="neutral" tone="subtle" shape="rounded">
        {t("never_synced")}
      </Badge>
    );
  }

  return (
    <Badge
      variant={VARIANTS[provider.syncStatus]}
      tone="subtle"
      shape="rounded"
      leftIcon={provider.syncStatus === "RUNNING" ? <Loader2 className="animate-spin" /> : undefined}
    >
      {t(`sync_status.${provider.syncStatus}`)}
    </Badge>
  );
}
