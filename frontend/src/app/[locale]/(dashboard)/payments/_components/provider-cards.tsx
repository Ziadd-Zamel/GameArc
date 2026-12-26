"use client";

import { Loader2, PlugZap } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import CopyButton from "@/components/shared/copy-button";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSwitchProvider, useTestJust2Pay } from "../_hooks/use-payments";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm not-last:border-b not-last:border-border-default">
      <span className="shrink-0 text-weaker">{label}</span>
      <span className="min-w-0 text-end font-medium text-strong">{children}</span>
    </div>
  );
}

function OfferSwitch({
  id,
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  disabled: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="flex items-start justify-between gap-4 rounded-xl bg-surface-neutral p-3">
      <span className="space-y-1">
        <span className="block text-sm font-medium text-strong">{label}</span>
        <span className="block text-sm text-weaker">{hint}</span>
      </span>
      <Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </label>
  );
}

function Title({ name, configured, sandbox }: { name: string; configured: boolean; sandbox: boolean }) {
  const t = useTranslations("Payments");
  return (
    <span className="flex flex-wrap items-center gap-2">
      <bdi>{name}</bdi>
      <Badge variant={configured ? "success" : "neutral"} tone="subtle" shape="rounded">
        {t(configured ? "configured" : "not_configured")}
      </Badge>
      {configured && sandbox ? (
        <Badge variant="warning" tone="subtle" shape="rounded">
          {t("sandbox")}
        </Badge>
      ) : null}
    </span>
  );
}

export default function ProviderCards({ providers: { cashly, just2pay } }: { providers: PaymentProviders }) {
  const t = useTranslations("Payments");
  const format = useFormatter();
  const { isPending: isTesting, testJust2Pay } = useTestJust2Pay();
  const { isPending: isSwitching, switchProvider } = useSwitchProvider();
  const date = (value: string | null) =>
    value ? format.dateTime(new Date(value), { dateStyle: "medium", timeStyle: "short" }) : t("never");

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <SectionCard
        title={<Title name="Just2Pay" configured={just2pay.configured} sandbox={just2pay.sandbox} />}
      >
        <OfferSwitch
          id="just2pay-enabled"
          label={t("show_cards")}
          hint={t(just2pay.configured ? "show_cards_hint" : "not_configured_hint")}
          checked={just2pay.enabled}
          disabled={isSwitching || !just2pay.configured}
          onChange={(just2payEnabled) => switchProvider({ just2payEnabled })}
        />
        <div className="mt-2">
          <Row label={t("takes_now")}>
            {just2pay.accepts.map((m) => t(`method.${m}`)).join(" · ") || t("takes_nothing")}
          </Row>
          <Row label={t("webhook_url")}>
            <span className="flex items-center justify-end gap-1">
              <span dir="ltr" className="break-all">
                {just2pay.webhookUrl}
              </span>
              <CopyButton value={just2pay.webhookUrl} />
            </span>
          </Row>
          <Row label={t("last_ping")}>{date(just2pay.lastPingAt)}</Row>
          <Row label={t("last_event")}>{date(just2pay.lastPaymentEventAt)}</Row>
          <Row label={t("waiting_events")}>{just2pay.waitingEvents}</Row>
          <Row label={t("open_payments")}>{just2pay.open}</Row>
          <Row label={t("issues_30d")}>
            <span className={just2pay.issues ? "text-error" : undefined}>{just2pay.issues}</span>
          </Row>
        </div>
        {just2pay.configured ? (
          <Button
            variant="outline"
            size="md"
            className="mt-3 rounded-lg"
            disabled={isTesting}
            onClick={() => testJust2Pay()}
          >
            {isTesting ? <Loader2 className="size-4 animate-spin" /> : <PlugZap className="size-4" />}
            {t("test_connection")}
          </Button>
        ) : null}
      </SectionCard>

      <SectionCard title={<Title name="Cashly" configured={cashly.configured} sandbox={cashly.sandbox} />}>
        <OfferSwitch
          id="cashly-enabled"
          label={t("show_cashly")}
          hint={t("show_cashly_hint")}
          checked={cashly.enabled}
          // Switching it off means Just2Pay takes over
          disabled={isSwitching || (cashly.enabled && !just2pay.configured)}
          onChange={(cashlyEnabled) => switchProvider({ cashlyEnabled })}
        />
      </SectionCard>
    </div>
  );
}
