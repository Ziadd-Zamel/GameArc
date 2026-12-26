"use client";

import * as React from "react";
import { ChevronDownIcon, TicketPercentIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Amount } from "@/components/features/catalogue/price";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Link } from "@/i18n/navigation";
import { toMoney } from "@/lib/utils/localize";

type Discount = { kind: "COUPON" | "FIRST_PURCHASE"; amount: number; code: string | null };

/*
 * The checkout's price: the discount code (closed behind one line), then the price, the discount and the total.
 * The amounts are the API's; a code that doesn't work says why and changes nothing.
 */
export function PriceSummary({
  subtotal,
  was,
  discount,
  total,
  updating,
  code,
  coupon,
  held,
  editable,
  takesCode,
  failed,
  onCode,
}: {
  subtotal: number;
  /** The price before the package's own discount; null without one */
  was: number | null;
  discount: Discount | null;
  total: number;
  /** A new price is on its way */
  updating: boolean;
  code: string | undefined;
  /** What the API said about the code */
  coupon: OrderQuote["coupon"];
  held: OrderQuote["firstPurchaseHeldBy"];
  /** False once the order exists: its price is settled */
  editable: boolean;
  /** False for a double: codes don't work on it */
  takesCode: boolean;
  /** The price could not be asked */
  failed: boolean;
  onCode: (code: string | null) => void;
}) {
  const t = useTranslations("Store.checkout");
  const answered = !updating && coupon?.code.toUpperCase() === code?.toUpperCase() ? coupon : null;
  const works = answered?.status === "APPLIED";
  const saved = was !== null && was > subtotal ? was - subtotal : 0;
  return (
    <div className="flex flex-col gap-3">
      {editable && takesCode ? (
        <CouponBox key={code ?? ""} code={code} busy={updating} works={works} onCode={onCode}>
          {code && failed ? (
            <FieldError>{t("coupon.failed")}</FieldError>
          ) : answered?.status === "BEATEN" ? (
            <p role="status" className="text-[13px] leading-[1.6] text-fg-body">
              {t("coupon.BEATEN")}
            </p>
          ) : answered && !works ? (
            <FieldError>
              {t(`coupon.${answered.status}`, {
                min: toMoney(answered.minOrder)?.toLocaleString("en-US") ?? "",
              })}
            </FieldError>
          ) : null}
        </CouponBox>
      ) : null}
      {editable && held ? (
        <Alert
          size="sm"
          tone="info"
          title={t("held", { n: held.number })}
          actions={
            <Link
              href={`/orders/${held.id}`}
              className="text-[13px] font-bold text-accent-text underline underline-offset-3"
            >
              {t("heldOpen")}
            </Link>
          }
        />
      ) : null}
      <dl
        aria-live="polite"
        aria-busy={updating || undefined}
        className={cn("flex flex-col gap-2 transition-opacity", updating && "opacity-60")}
      >
        {discount || saved ? (
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <dt className="text-fg-muted">{t("price")}</dt>
            <dd>
              <Amount value={subtotal + saved} size="sm" />
            </dd>
          </div>
        ) : null}
        {saved ? (
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <dt className="font-semibold text-sale-text">{t("discount.PACKAGE")}</dt>
            <dd className="[&_*]:text-sale-text">
              <Amount value={-saved} size="sm" />
            </dd>
          </div>
        ) : null}
        {discount ? (
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <dt className="font-semibold text-lime-text">
              {t(`discount.${discount.kind}`, { code: discount.code ?? "" })}
            </dt>
            <dd className="[&_*]:text-lime-text">
              <Amount value={-discount.amount} size="sm" />
            </dd>
          </div>
        ) : null}
        <div className="flex items-baseline justify-between gap-3 font-bold text-fg-strong">
          <dt>{t("total")}</dt>
          <dd>
            <Amount value={total} size="xl" />
          </dd>
        </div>
      </dl>
    </div>
  );
}

function CouponBox({
  code,
  busy,
  works,
  onCode,
  children,
}: {
  code: string | undefined;
  busy: boolean;
  works: boolean;
  onCode: (code: string | null) => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("Store.checkout.coupon");
  const [open, setOpen] = React.useState(Boolean(code));
  const [text, setText] = React.useState(code ?? "");
  const id = React.useId();

  if (code && works)
    return (
      <p
        role="status"
        className="flex items-center gap-2.5 rounded-[14px] bg-lime-subtle py-1.5 ps-3.5 pe-1.5 text-[14px] font-semibold text-lime-text [&>svg]:size-5 [&>svg]:flex-none"
      >
        <TicketPercentIcon aria-hidden />
        <span className="min-w-0 flex-1">
          {t("applied")}:{" "}
          <bdi dir="ltr" className="font-extrabold break-all">
            {code.toUpperCase()}
          </bdi>
        </span>
        <Button variant="ghost" size="icon-sm" aria-label={t("remove")} onClick={() => onCode(null)}>
          <XIcon aria-hidden />
        </Button>
      </p>
    );

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-9 items-center gap-2 rounded-[6px] text-[14px] font-semibold text-accent-text outline-none hover:underline hover:underline-offset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring [&>svg]:size-[18px]"
      >
        <TicketPercentIcon aria-hidden />
        {t("ask")}
        <ChevronDownIcon aria-hidden className={cn("transition-transform", open && "rotate-180")} />
      </button>
      <form
        id={id}
        hidden={!open}
        className="mt-1.5 flex flex-col gap-1.5 rounded-[18px] bg-field-panel p-3"
        onSubmit={(e) => {
          e.preventDefault();
          const next = text.trim().toUpperCase();
          if (next !== (code ?? "")) onCode(next || null);
        }}
      >
        <InputGroup>
          <InputGroupInput
            aria-label={t("label")}
            placeholder={t("label")}
            dir={text ? "ltr" : "auto"}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={40}
            enterKeyHint="done"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" size="sm" variant="secondary" loading={busy && Boolean(code)}>
              {t("apply")}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {children}
      </form>
    </div>
  );
}
