"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useSyncProvider } from "../_hooks/use-provider";

/** Starts a catalog sync. Off while one runs or when the backend has no API keys for the provider. */
export default function SyncProviderButton({
  provider,
  size = "md",
}: {
  provider: Provider;
  size?: "md" | "lg";
}) {
  const t = useTranslations("Providers");
  const { syncProvider, isPending } = useSyncProvider();

  const running = provider.syncStatus === "RUNNING";

  return (
    <Button
      type="button"
      variant="default"
      size={size}
      className="rounded-lg"
      disabled={isPending || running || !provider.isConfigured || !provider.isActive}
      title={!provider.isConfigured ? t("not_configured_hint") : undefined}
      onClick={() => syncProvider(provider.id)}
    >
      <RefreshCw className={isPending || running ? "size-4 animate-spin" : "size-4"} />
      {running ? t("syncing") : t("sync")}
    </Button>
  );
}
