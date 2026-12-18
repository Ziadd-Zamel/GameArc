"use client";

import { Loader2, Power, PowerOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { ConfirmActionAlert } from "@/components/shared/dialogs/confirm-action-alert";
import { Button } from "@/components/ui/button";
import { useSetProviderActive } from "../../_hooks/use-provider";

/** Turns a provider off (asks first: orders stop going to it) or back on */
export default function ProviderPowerButton({ provider }: { provider: Provider }) {
  const t = useTranslations("Providers");
  const { isPending, setProviderActive } = useSetProviderActive();
  const run = () => setProviderActive({ id: provider.id, isActive: !provider.isActive });

  if (!provider.isActive) {
    return (
      <Button size="lg" variant="outline" className="rounded-lg" disabled={isPending} onClick={run}>
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <Power className="size-4" />}
        {t("turn_on")}
      </Button>
    );
  }
  return (
    <ConfirmActionAlert
      title={t("turn_off_title", { name: provider.name })}
      description={t("turn_off_description")}
      confirmLabel={t("turn_off")}
      cancelLabel={t("cancel")}
      confirmVariant="danger"
      isPending={isPending}
      onConfirm={run}
    >
      <Button
        size="lg"
        variant="outline"
        className="rounded-lg text-error hover:text-error"
        disabled={isPending}
      >
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <PowerOff className="size-4" />}
        {t("turn_off")}
      </Button>
    </ConfirmActionAlert>
  );
}
