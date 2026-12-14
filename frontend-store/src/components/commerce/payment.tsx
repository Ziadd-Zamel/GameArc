"use client";

import { Info, Lock, Smartphone, Landmark } from "lucide-react";
import type { ReactNode } from "react";
import { RadioCardGroup } from "@/components/ds/choice";
import { useCommerce } from "./i18n";
import { Amount } from "./price";
import type { PaymentMethod } from "./types";

/**
 * Payment presentation. GameArc takes payments through Cashly: Egyptian mobile wallets (Vodafone Cash,
 * Etisalat/e& Cash, Orange Cash, WE Pay) and InstaPay; the customer picks the method on Cashly's page.
 * No official logos are in the project yet: methods show their name as text, never a drawn imitation of a logo.
 * Fees and limits are not shown because no real data exists for them.
 */

export function PaymentMark({ method, size = "md" }: { method: PaymentMethod; size?: "sm" | "md" }) {
  const Icon = method.id === "instapay" ? Landmark : Smartphone;
  return (
    <span className="cm-paymark" data-size={size} data-id={method.id}>
      {method.logo ? null : <Icon aria-hidden="true" />}
      <bdi>{method.name}</bdi>
    </span>
  );
}

/** Row: mark, kind and an optional trailing slot (status, amount). For summaries and order details. */
export function PaymentRow({ method, trailing }: { method: PaymentMethod; trailing?: ReactNode }) {
  return (
    <div className="cm-payrow" data-off={method.disabled || undefined}>
      <PaymentMark method={method} />
      <span className="cm-payrow__kind">{method.disabled && method.disabledReason ? method.disabledReason : method.kind}</span>
      {trailing ? <span className="cm-payrow__end">{trailing}</span> : null}
    </div>
  );
}

/** Logo strip: the accepted methods, quietly, for footers and purchase areas. */
export function PaymentStrip({ methods, label }: { methods: PaymentMethod[]; label: string }) {
  return (
    <div className="cm-paystrip">
      <span className="cm-paystrip__label">
        <Lock aria-hidden="true" />
        {label}
      </span>
      <ul className="cm-paystrip__list">
        {methods.map((m) => (
          <li key={m.id}>
            <PaymentMark method={m} size="sm" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Method selector built on the approved radio cards. Presentational for now: the current checkout chooses the
 * method on the gateway's page, so this is for a future in-store choice only.
 */
export function PaymentSelector({ label, methods, defaultValue }: { label: string; methods: PaymentMethod[]; defaultValue?: string }) {
  // One group only: methods split into several groups would allow two selections at once.
  return (
    <RadioCardGroup
      label={label}
      defaultValue={defaultValue}
      options={methods.map((m) => {
        const Icon = m.id === "instapay" ? Landmark : Smartphone;
        return { value: m.id, label: m.name, description: m.kind, icon: <Icon aria-hidden="true" />, disabled: m.disabled, reason: m.disabled ? m.disabledReason : undefined };
      })}
    />
  );
}

/** Compact option chips, for a tight sheet. Same radio semantics via the approved group. */
export function CompactPaymentOptions({ label, methods, defaultValue }: { label: string; methods: PaymentMethod[]; defaultValue?: string }) {
  return <RadioCardGroup label={label} columns={2} options={methods.map((m) => ({ value: m.id, label: m.name, disabled: m.disabled, reason: m.disabled ? m.disabledReason : undefined }))} defaultValue={defaultValue} />;
}

/** Numbered instructions, e.g. what happens on the payment page. */
export function PaymentInstructions({ title, steps }: { title: string; steps: string[] }) {
  return (
    <div className="cm-payinst">
      <p className="cm-payinst__title">
        <Info aria-hidden="true" />
        {title}
      </p>
      <ol>
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </div>
  );
}

/** The amount to pay, with the note that wallets take whole pounds (the backend rounds the request up). */
export function PaymentAmount({ amount, note }: { amount: number; note?: string }) {
  const { t } = useCommerce();
  return (
    <div className="cm-payamount">
      <span className="cm-payamount__label">{t.youPay}</span>
      <Amount value={amount} size="xl" />
      {note ? <span className="cm-payamount__note">{note}</span> : null}
    </div>
  );
}
