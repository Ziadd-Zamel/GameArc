"use client";

import { ChevronRight, Info, Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ds/button";
import { QuantityStepper } from "@/components/ds/numeric";
import { Ltr } from "@/components/ds/root";
import { ArtFrame, ArtPending } from "./art";
import { useStoreText } from "./copy";
import { formatNumber, useCommerce } from "./i18n";
import { usePdpText, type PdpProduct, type Purchase } from "./pdp";
import { Amount, SummaryList, SummaryRow } from "./price";
import type { Artwork, PackageOption } from "./types";

/**
 * Purchase parts for GameArc's real flow: one product, one package, a quantity (up to the store's maxOrderQuantity,
 * 10 by default), the account fields, then the payment page. There is no cart and no coupon in the backend, so
 * neither is built here. Nothing here orders or pays: the buy actions call the page's own handler.
 *
 * - QuantityField: the kit QuantityStepper with the price line ("total", approved) or the unit price ("each").
 * - OrderSummary: the product page summary panel (approved, layout D). Styles: pdp.css.
 * - BuyBar: the phone purchase bar, "pinned" (approved, fixed to the bottom) or "simple" (cm-sticky).
 * - Checkout parts, for the order review / checkout page: SelectedPackage, PurchaseSummary, TotalsBlock,
 *   PurchaseAction, CheckoutSummary. Styles: commerce.css.
 */

/* ------------------------------------------------ Quantity ------------------------------------------------ */

/**
 * "total" (default): the stepper on the kit's tinted surface with the package price under it and, from 2 up, the
 * running total; disabled with a reason until a package is chosen. "each": the stepper with the unit price beside
 * it. The order limit (10, the backend's) is the stepper's own message.
 */
export function QuantityField({
  unitPrice,
  max = 10,
  defaultValue = 1,
  onValueChange,
  variant = "total",
  label,
  texts,
}: {
  /** null = no package chosen yet (disables the stepper). */
  unitPrice: number | null;
  max?: number;
  defaultValue?: number;
  onValueChange?: (n: number) => void;
  variant?: "total" | "each";
  /** Overrides the stepper's label. */
  label?: string;
  /** Overrides the stepper's words and the "each" word. */
  texts?: { decrease: string; increase: string; limit: string; each: string };
}) {
  const x = useStoreText();
  const [n, setN] = useState(defaultValue);
  const off = unitPrice === null;
  const words = texts ?? { ...x.qty, each: x.each };
  if (variant === "each")
    return (
      <div className="cm-qty">
        <QuantityStepper
          label={label ?? x.qtyLabel}
          max={max}
          texts={words}
          defaultValue={defaultValue}
          disabled={off}
          onValueChange={onValueChange}
        />
        {off ? null : (
          <span className="cm-qty__each">
            <Amount value={unitPrice} size="sm" /> {words.each}
          </span>
        )}
      </div>
    );
  return (
    <div
      className="sf-qty opt-surface ds-surface"
      data-tone="inset"
      data-off={off || undefined}
    >
      <QuantityStepper
        label={label ?? x.qtyLabel}
        min={1}
        max={max}
        defaultValue={defaultValue}
        disabled={off}
        texts={words}
        onValueChange={(v) => {
          setN(v);
          onValueChange?.(v);
        }}
      />
      <p className="sf-qty__line" aria-live="polite">
        {off ? (
          x.choosePkg
        ) : (
          <>
            <Amount value={unitPrice} size="sm" /> <span>{words.each}</span>
            {n > 1 ? (
              <>
                <span aria-hidden="true"> × </span>
                <bdi dir="ltr" className="t-num">
                  {formatNumber(n)}
                </bdi>
                <span aria-hidden="true"> = </span>
                <strong>
                  <Amount value={unitPrice * n} size="sm" />
                </strong>
              </>
            ) : null}
          </>
        )}
      </p>
    </div>
  );
}

/* ------------------------------------------------ Product page summary and buy bar ------------------------------------------------ */

function Notice({ purchase }: { purchase: Purchase }) {
  const t = usePdpText();
  if (!purchase.notice) return null;
  return (
    <p className="pdp-notice" role="status" data-tone={purchase.notice}>
      <Info aria-hidden="true" />
      {purchase.notice === "preview" ? t.preview : t.pick}
    </p>
  );
}

/** The product page's order summary (approved, layout D): product, package, unit price, quantity, total, buy. */
export function OrderSummary({
  product,
  purchase,
}: {
  product: PdpProduct;
  purchase: Purchase;
}) {
  const t = usePdpText();
  const { pkg, qty, total } = purchase;
  return (
    <section className="pdp-summary" aria-labelledby="pdp-summary-h">
      <h2 id="pdp-summary-h" className="pdp-summary__title">
        {t.summary}
      </h2>
      <dl className="pdp-summary__rows">
        <div>
          <dt>{t.product}</dt>
          <dd>{product.name}</dd>
        </div>
        <div>
          <dt>{t.pkg}</dt>
          <dd dir="auto">
            {pkg ? [pkg.name, pkg.duration].filter(Boolean).join(" · ") : "—"}
          </dd>
        </div>
        <div>
          <dt>{t.unit}</dt>
          <dd>{pkg ? <Amount value={pkg.price} size="sm" /> : "—"}</dd>
        </div>
        <div>
          <dt>{t.count}</dt>
          <dd className="t-num">{qty}</dd>
        </div>
      </dl>
      <div className="pdp-summary__total">
        <span>{t.total}</span>
        {total !== null ? (
          <Amount value={total} size="xl" />
        ) : (
          <span className="pdp-summary__none">{t.none}</span>
        )}
      </div>
      <Button variant="primary" size="lg" block onClick={purchase.buy}>
        {t.buy}
      </Button>
      <Notice purchase={purchase} />
      <p className="pdp-summary__pay">
        {t.pay}: {product.payments.join(" · ")}
      </p>
    </section>
  );
}

/**
 * The purchase bar for phones.
 * - "pinned" (default, approved): fixed to the bottom with the choice, the total and the buy button; reads the
 *   page's purchase state. `always` shows it on every width (layout C).
 * - "simple": the chosen package's name, the total and an action, from plain props. `inline` renders it in place
 *   (previews) instead of fixed to the viewport.
 */
export function BuyBar(
  props:
    | { variant?: "pinned"; purchase: Purchase; always?: boolean }
    | {
        variant: "simple";
        pkgName?: string;
        total?: number;
        cta: string;
        disabled?: boolean;
        inline?: boolean;
      },
) {
  const t = usePdpText();
  const { locale } = useCommerce();
  if (props.variant === "simple") {
    const { pkgName, total, cta, disabled, inline } = props;
    return (
      <div className="cm-sticky" data-inline={inline || undefined}>
        <div className="cm-sticky__text">
          <span className="cm-sticky__pkg" dir="auto">
            {pkgName ??
              (locale === "ar" ? "لم تختر باقة بعد" : "No package chosen yet")}
          </span>
          {total !== undefined ? <Amount value={total} size="lg" /> : null}
        </div>
        <Button disabled={disabled}>{cta}</Button>
      </div>
    );
  }
  const { purchase, always } = props;
  const { pkg, qty, total } = purchase;
  return (
    <div className="pdp-bar" data-always={always || undefined}>
      <div className="pdp-bar__in">
        <div className="pdp-bar__info">
          <span className="pdp-bar__pkg" dir="auto">
            {pkg
              ? `${[pkg.name, pkg.duration].filter(Boolean).join(" · ")}${qty > 1 ? ` × ${qty}` : ""}`
              : t.none}
          </span>
          {total !== null ? <Amount value={total} size="lg" /> : null}
        </div>
        <Button variant="primary" onClick={purchase.buy}>
          {t.buy}
        </Button>
      </div>
      <Notice purchase={purchase} />
    </div>
  );
}

/* ------------------------------------------------ Checkout parts ------------------------------------------------ */

export type PurchaseLine = {
  product: string;
  art: Artwork | null;
  ratio: "5/7" | "3/4" | "1/1";
  pkg: PackageOption;
  region?: string;
  account?: { label: string; value: string }[];
  quantity: number;
};

/** The chosen package, shown right after selection and in summaries. */
export function SelectedPackage({
  pkg,
  region,
  onChange,
  changeLabel,
}: {
  pkg: PackageOption;
  region?: string;
  onChange?: () => void;
  changeLabel?: string;
}) {
  const { t } = useCommerce();
  return (
    <div className="cm-selpkg">
      <span className="cm-selpkg__what">
        <span className="cm-selpkg__kicker">{t.youGet}</span>
        <strong dir="auto">{pkg.name}</strong>
        {pkg.bonusText ? (
          <span className="cm-selpkg__bonus">{pkg.bonusText}</span>
        ) : null}
        {region ? <span className="cm-selpkg__region">{region}</span> : null}
      </span>
      <span className="cm-selpkg__pay">
        <span className="cm-selpkg__kicker">{t.youPay}</span>
        <Amount value={pkg.price} size="lg" />
      </span>
      {onChange ? (
        <Button variant="text" size="sm" onClick={onChange}>
          {changeLabel}
        </Button>
      ) : null}
    </div>
  );
}

/** Product purchase summary: artwork thumbnail, product, package, region and account. */
export function PurchaseSummary({
  line,
  title,
}: {
  line: PurchaseLine;
  title: string;
}) {
  return (
    <section className="cm-psum" aria-label={title}>
      <span className="cm-psum__thumb">
        {line.art ? (
          <ArtFrame art={line.art} ratio={line.ratio} sizes="64px" />
        ) : (
          <ArtPending ratio={line.ratio} name={line.product} />
        )}
      </span>
      <div className="cm-psum__text">
        <strong dir="auto">{line.product}</strong>
        <span dir="auto">
          {line.pkg.name}
          {line.quantity > 1 ? (
            <>
              {" "}
              <Ltr>× {line.quantity}</Ltr>
            </>
          ) : null}
        </span>
        {line.region ? (
          <span className="cm-psum__muted">{line.region}</span>
        ) : null}
        {line.account?.map((a) => (
          <span key={a.label} className="cm-psum__muted">
            {a.label}: <Ltr>{a.value}</Ltr>
          </span>
        ))}
      </div>
    </section>
  );
}

/** Totals: subtotal, an optional real discount, an optional real fee, total. */
export function TotalsBlock({
  unitPrice,
  quantity,
  discount,
  fee,
  labels,
}: {
  unitPrice: number;
  quantity: number;
  discount?: number;
  fee?: number;
  labels: {
    subtotal: string;
    discount: string;
    fee: string;
    total: string;
    title: string;
  };
}) {
  const sub = unitPrice * quantity;
  const total = sub - (discount ?? 0) + (fee ?? 0);
  return (
    <SummaryList label={labels.title}>
      <SummaryRow
        label={`${labels.subtotal} (${formatNumber(quantity)})`}
        amount={sub}
        kind="subtotal"
      />
      {discount ? (
        <SummaryRow label={labels.discount} amount={discount} kind="discount" />
      ) : null}
      {fee !== undefined ? (
        <SummaryRow label={labels.fee} amount={fee} kind="fee" />
      ) : null}
      <SummaryRow label={labels.total} amount={total} kind="total" />
    </SummaryList>
  );
}

/** Purchase action area: total + primary action + reassurance line. */
export function PurchaseAction({
  total,
  cta,
  note,
  disabled,
  loading,
  hint,
}: {
  total: number;
  cta: string;
  note?: string;
  disabled?: boolean;
  loading?: boolean;
  hint?: string;
}) {
  const { locale } = useCommerce();
  return (
    <div className="cm-buy">
      <div className="cm-buy__total">
        <span>{locale === "ar" ? "الإجمالي" : "Total"}</span>
        <Amount value={total} size="xl" />
      </div>
      <Button
        size="lg"
        block
        disabled={disabled}
        loading={loading}
        trailing={<ChevronRight className="ds-dir" aria-hidden="true" />}
      >
        {cta}
      </Button>
      {hint ? <p className="cm-buy__hint">{hint}</p> : null}
      {note ? (
        <p className="cm-buy__note">
          <Lock aria-hidden="true" />
          {note}
        </p>
      ) : null}
    </div>
  );
}

/** Checkout summary panel: purchase summary + totals + action. */
export function CheckoutSummary({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <aside className="cm-checkout" aria-label={title}>
      <h3 className="cm-checkout__title">{title}</h3>
      {children}
    </aside>
  );
}
