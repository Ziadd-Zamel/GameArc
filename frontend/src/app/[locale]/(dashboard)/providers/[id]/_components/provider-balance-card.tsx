"use client";

import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { convertCurrency } from "@/lib/utils/convert-currency";
import { Money } from "./catalog-cells";
import LowBalanceAlertDialog from "./low-balance-alert-dialog";

type ProviderBalanceCardProps = {
  provider: Provider;
  /** null when the balance couldn't be read (see error) */
  balance: ProviderBalances | null;
  error: string | null;
  /** The available balance is also shown in this currency */
  zone: ZonePricing | null;
};

/** Our money at the provider, read live when the page loads or on Refresh. */
export default function ProviderBalanceCard({ provider, balance, error, zone }: ProviderBalanceCardProps) {
  const t = useTranslations("Providers");
  const format = useFormatter();
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();

  const main = balance?.balances.find((b) => b.currency === balance.currency) ?? null;
  // Other currencies are only worth a line when they hold money
  const others = (balance?.balances ?? []).filter(
    (b) => b !== main && (Number(b.available) > 0 || Number(b.reserved) > 0 || Number(b.pending) > 0),
  );

  const alert = provider.lowBalanceAlert !== null ? Number(provider.lowBalanceAlert) : null;
  const isLow = main !== null && alert !== null && Number(main.available) < alert;
  const converted =
    main && zone && balance
      ? convertCurrency(Number(main.available), balance.currency, zone.currency, zone.rates)
      : null;

  return (
    <section className="mt-4 rounded-xl bg-surface-raised p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-strong">{t("balance")}</h3>
          {balance ? (
            <p className="text-xs text-weaker">
              {t("balance_checked", {
                time: format.dateTime(new Date(balance.checkedAt), { timeStyle: "short" }),
              })}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {balance ? <LowBalanceAlertDialog provider={provider} currency={balance.currency} /> : null}
          <Button
            type="button"
            variant="outline"
            size="md"
            className="rounded-lg"
            disabled={isRefreshing}
            onClick={() => startRefresh(() => router.refresh())}
          >
            {isRefreshing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            {t("refresh")}
          </Button>
        </div>
      </div>

      {error !== null ? (
        <p className="mt-3 text-sm text-error">{error}</p>
      ) : main && balance ? (
        <>
          {isLow ? (
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-warning-weakest p-3 text-sm text-warning">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                {t("balance_low", {
                  amount: format.number(alert ?? 0, { maximumFractionDigits: 2 }),
                  currency: balance.currency,
                  provider: provider.name,
                })}
              </span>
            </div>
          ) : null}

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {/* Available: what orders can spend */}
            <div className="rounded-lg border border-border-default p-3">
              <p className="text-xs text-weaker">{t("balance_available")}</p>
              {converted !== null && zone ? (
                <>
                  <p className={isLow ? "text-xl font-bold text-warning" : "text-xl font-bold text-strong"}>
                    <Money amount={converted} currency={zone.currency} maximumFractionDigits={2} />
                  </p>
                  <p className="text-xs text-weaker">
                    <Money amount={main.available} currency={main.currency} maximumFractionDigits={2} />
                  </p>
                </>
              ) : (
                <p className={isLow ? "text-xl font-bold text-warning" : "text-xl font-bold text-strong"}>
                  <Money amount={main.available} currency={main.currency} maximumFractionDigits={2} />
                </p>
              )}
            </div>
            <div className="rounded-lg border border-border-default p-3">
              <p className="text-xs text-weaker">{t("balance_reserved")}</p>
              <p className="text-base font-semibold text-strong">
                <Money amount={main.reserved} currency={main.currency} maximumFractionDigits={2} />
              </p>
              <p className="text-xs text-weaker">{t("balance_reserved_hint")}</p>
            </div>
            <div className="rounded-lg border border-border-default p-3">
              <p className="text-xs text-weaker">{t("balance_pending")}</p>
              <p className="text-base font-semibold text-strong">
                <Money amount={main.pending} currency={main.currency} maximumFractionDigits={2} />
              </p>
              <p className="text-xs text-weaker">{t("balance_pending_hint")}</p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-weaker">
            <span>
              {alert !== null
                ? t("alert_at", {
                    amount: format.number(alert, { maximumFractionDigits: 2 }),
                    currency: balance.currency,
                  })
                : t("alert_off")}
            </span>
            {others.map((b) => (
              <span key={b.currency}>
                {t("balance_other")}:{" "}
                <Money amount={b.available} currency={b.currency} maximumFractionDigits={2} />
              </span>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
