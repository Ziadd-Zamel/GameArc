"use client";

import * as React from "react";
import { LockIcon, MailIcon, PencilIcon, UserRoundIcon } from "lucide-react";
import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";

import { IconInput } from "@/components/features/auth/icon-input";
import { localPhone, PhoneInput } from "@/components/features/auth/phone-input";
import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { CardHeader, DetailsIcon, OrderIcon, PaymentIcon } from "@/components/features/order/card-header";
import { OrderRow } from "@/components/features/order/order-row";
import { OrderThumb } from "@/components/features/order/order-thumb";
import { PaymentChoice, pickMethod } from "@/components/features/payment/payment-choice";
import PaymentLogos from "@/components/features/payment/payment-logos";
import { ArtPending } from "@/components/features/catalogue/product-art";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useCancelOrder,
  useErrorMessage,
  useErrorToast,
  useMyOrder,
  usePayOrder,
  usePlaceOrder,
  useQuote,
  useSession,
} from "@/hooks";
import { isServiceError } from "@/lib/errors/service-error";
import { toMoney } from "@/lib/utils/localize";
import { Link, useRouter } from "@/i18n/navigation";
import {
  forgetPassword,
  parseDraft,
  readDraftText,
  subscribeDraft,
  checkoutHref,
  setDraftCoupon,
  setDraftOrder,
  withPassword,
  type PurchaseDraft,
} from "@/lib/purchase/draft";

import LoginForm from "../../(auth)/_components/login-form";
import RegisterForm from "../../(auth)/_components/register-form";
import { DoubleEach, DoubleTotal } from "@/components/features/product/package-options";
import { PriceSummary } from "./price-summary";
import { productPath } from "@/lib/utils/product-path";
import { steamCountryName } from "@/lib/utils/steam-countries";
import type { ProductView } from "@/components/features/product/to-product-view";

/*
 * The checkout (Acwady's flow, GameArc's look):
 *  - Your order (beside, on the end side, from lg; first on phones): the artwork, product, package × quantity, the
 *    account it is delivered to, one "Edit" back to the product, the total and the ways to pay.
 *  - Your account: signed in → their details as filled, disabled fields; signed out → "New account" / "Log in" tabs with the
 *    store's own forms (sign-up asks for the emailed code). Either form goes straight on to pay once signed in.
 *  - One button for the whole page: signed out it sends the open form and then pays, signed in it pays. Below lg
 *    it comes with the total right after the form, part of the page; from lg it is in the order card beside.
 *    Paying places the order (POST /orders, one idempotency key per attempt) and goes to the payment page (Cashly, or Just2Pay for a card). A customer who comes
 *    back without paying continues here: the button pays that same order. Once it is paid, its own page takes over.
 * The price and its discount come from POST /orders/quote, asked again when the code or the customer changes; the
 * order is sent with the total shown, and the server refuses it when it would cost more.
 */

const card = "rounded-[20px] bg-surface p-[clamp(16px,2.4vw,22px)] shadow-sm";

// The saved choice lives in localStorage: read it after hydration (undefined until then)
function useDraft(slug: string | undefined): PurchaseDraft | null | undefined {
  const raw = React.useSyncExternalStore(subscribeDraft, readDraftText, () => undefined);
  return React.useMemo(
    () => (raw === undefined ? undefined : withPassword(parseDraft(raw, slug))),
    [raw, slug],
  );
}

export default function CheckoutView({
  view,
  ordersEnabled,
  paymentMethods,
}: {
  view: ProductView | null;
  ordersEnabled: boolean;
  paymentMethods: PaymentMethod[];
}) {
  // Translation
  const t = useTranslations("Store.checkout");
  const ts = useTranslations("Store");
  const tp = useTranslations("Store.product");
  const locale = useLocale();
  const ta = useTranslations("Store.auth");
  const tn = useTranslations("Store.payNames");

  // Who is buying, and what
  // Two presses in the same instant pay once
  const sending = React.useRef(false);
  const free = () => {
    sending.current = false;
  };

  const session = useSession();
  const user = session.data ?? null;
  const draft = useDraft(view?.slug);
  const slug = draft?.slug;
  const router = useRouter();
  const [tab, setTab] = React.useState("register");
  const [wantedMethod, setWantedMethod] = React.useState<PaymentProvider | null>(null);
  const [formPending, setFormPending] = React.useState(false);
  // Signed in from this page's form: paying starts by itself, once (PayOnce)
  const [signedInHere, setSignedInHere] = React.useState(false);
  // The total they saw before signing in: a higher one (the first-purchase discount is not for them) is shown first
  const shownTotal = React.useRef<number | null>(null);
  const seenTotal = React.useRef<number | null>(null);
  const onSignedIn = React.useCallback(() => {
    seenTotal.current = shownTotal.current;
    setSignedInHere(true);
  }, []);
  const placeOrder = usePlaceOrder();
  const payOrder = usePayOrder();
  const cancelOrder = useCancelOrder();
  const payError = payOrder.error ?? placeOrder.error;
  const { message } = useErrorMessage(payError);
  // The API's answer is a toast, never a box in the summary
  useErrorToast(payError, message);

  // The unpaid order this choice already made, if any
  const orderId = draft?.orderId;
  const existing = useMyOrder(user ? orderId : null);
  const { refetch: refetchOrder } = existing;
  const orderStatus = existing.data?.status;
  const orderGone = isServiceError(existing.error) && existing.error.kind === "not_found";
  const { newAttempt } = placeOrder;
  React.useEffect(() => {
    if (!orderId || !slug) return;
    // Cancelled (or left too long): the next press makes a new order
    if (orderStatus === "CANCELED" || orderGone) {
      newAttempt();
      setDraftOrder(slug, null);
    } else if (orderStatus && orderStatus !== "PENDING_PAYMENT") router.replace(`/orders/${orderId}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- newAttempt is a new function on every render
  }, [orderId, slug, orderStatus, orderGone, router]);

  // Back from the payment page with the browser's back button: the page returns as it was left, with the button still busy
  const { reset: resetPlace } = placeOrder;
  const { reset: resetPay } = payOrder;
  React.useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      resetPlace();
      resetPay();
      void refetchOrder();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [resetPlace, resetPay, refetchOrder]);

  const line = findLine(view, draft);

  // The price with its discount. An order already made has its own
  const account = { ...draft?.fields };
  delete account.PASSWORD;
  // Discount codes don't work on a double: one kept from another package is not sent
  const double = (line?.pkg.deliverTimes ?? 1) > 1;
  const code = double ? undefined : draft?.couponCode;
  const quote = useQuote(
    draft && line && !orderId && line.pkg.inStock && !session.isPending
      ? {
          packageId: line.pkg.id,
          quantity: draft.quantity,
          fields: account,
          ...(code ? { couponCode: code } : {}),
          ...(user && draft.replaces ? { replacesOrderId: draft.replaces } : {}),
        }
      : null,
    user?.id ?? null,
  );
  const { refetch: refetchQuote } = quote;

  // Still reading the saved choice
  if (draft === undefined) return <CheckoutOpening title={t("title")} />;

  if (!view || !line || !draft) {
    return (
      <div className="flex w-full flex-1 flex-col bg-page">
        <div className="container-page py-10 lg:py-16">
          <CatalogueState
            illustration="products"
            titleAs="h1"
            title={t("emptyTitle")}
            description={t("emptyText")}
            action={
              <Link href="/" className={buttonVariants()}>
                {t("browse")}
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const { pkg, region } = line;
  const gift = view.kind === "GIFT_CARD";
  const thumb = gift ? (view.art ?? view.thumb) : view.thumb;
  const unpaid = existing.data?.status === "PENDING_PAYMENT" ? existing.data : null;
  const method = pickMethod(paymentMethods, wantedMethod ?? unpaid?.paymentProvider);
  // An order already made keeps its price
  const quoted = orderId ? undefined : quote.data;
  const total = toMoney(unpaid?.totalPrice ?? quoted?.total) ?? pkg.price * draft.quantity;
  const off = unpaid
    ? { kind: unpaid.discountKind, amount: toMoney(unpaid.discountAmount), code: unpaid.couponCode }
    : quoted?.discount && { ...quoted.discount, amount: toMoney(quoted.discount.amount) };
  const discount = off?.kind && off.amount ? { kind: off.kind, amount: off.amount, code: off.code } : null;
  const updating = !orderId && (quote.isPlaceholderData || quote.isFetching);
  const couponWorks = quoted?.coupon?.status === "APPLIED";
  const here = checkoutHref(view.slug);
  // Once per account: said beside the button, which stays off
  const taken = quoted?.doubleTaken ?? null;
  const accountRows = view.fields
    .map((f) => ({
      label: f.label || tp(`fields.${f.kind}`),
      // A game password is never shown back, not even to the customer who typed it
      value:
        f.kind === "PASSWORD" && draft.fields.PASSWORD
          ? "••••••••"
          : (f.kind === "SERVER_ID" && draft.serverName) || draft.fields[f.kind],
    }))
    .concat(
      draft.fields.STEAM_COUNTRY
        ? [{ label: tp("fields.STEAM_COUNTRY"), value: steamCountryName(draft.fields.STEAM_COUNTRY, locale) }]
        : [],
    )
    .filter((r): r is { label: string; value: string } => Boolean(r.value));

  // The password lives in memory only: after a reload or in a new tab it has to be typed again (an order already made
  // has it, encrypted on the server)
  const passwordGone = !orderId && view.fields.some((f) => f.kind === "PASSWORD") && !draft.fields.PASSWORD;

  const blocked = !ordersEnabled
    ? t("closed")
    : !pkg.inStock && !orderId
      ? t("unavailable")
      : passwordGone
        ? t("passwordAgain")
        : null;

  const pay = async () => {
    if (!user || blocked || taken || sending.current) return;
    sending.current = true;
    placeOrder.reset();
    if (orderId) {
      // Paid or cancelled meanwhile: the order's new status decides (see the effect above)
      payOrder.mutate(
        { id: orderId, paymentProvider: method },
        { onError: () => void refetchOrder(), onSettled: free },
      );
      return;
    }
    // Changed after leaving Cashly: the first order goes. Already paid or cancelled: nothing to do
    if (draft.replaces) await cancelOrder.mutateAsync(draft.replaces).catch(() => undefined);
    placeOrder.mutate(
      {
        packageId: pkg.id,
        quantity: draft.quantity,
        fields: draft.fields,
        expectedTotal: total,
        ...(code && couponWorks ? { couponCode: code } : {}),
        ...(draft.serverListId ? { serverListId: draft.serverListId } : {}),
        paymentProvider: method,
      },
      {
        // The order page clears the saved choice once it is paid
        onSuccess: (order) => {
          forgetPassword();
          setDraftOrder(view.slug, order.id);
          if (order.paymentUrl) return;
          if (order.status !== "PENDING_PAYMENT") return router.push(`/orders/${order.id}`);
          // No payment page came: stay here, the next press asks for it again
          placeOrder.reset();
          toast.error(t("payFailed"));
        },
        onError: (err) => {
          // Another price than the one shown, or the code ran out meanwhile: show today's
          if (
            isServiceError(err) &&
            (err.code === "PRICE_CHANGED" || /^(COUPON|DOUBLE)_/.test(err.code ?? ""))
          )
            void refetchQuote();
        },
        onSettled: free,
      },
    );
  };

  // The page's one button: it sends the open form when signed out, and pays when signed in
  const paying =
    cancelOrder.isPending ||
    placeOrder.isPending ||
    placeOrder.isSuccess ||
    payOrder.isPending ||
    payOrder.isSuccess;
  const action = (className?: string) => (
    <Button
      size="lg"
      className={className}
      {...(user ? { type: "button", onClick: pay } : { type: "submit", form: `checkout-${tab}` })}
      disabled={
        session.isPending ||
        updating ||
        Boolean(blocked || taken) ||
        (Boolean(user && orderId) && existing.isPending)
      }
      loading={paying || formPending}
    >
      {paying ? t("paying") : user ? t("pay") : t("continue")}
    </Button>
  );

  // A choice that already has an order waits for its status: unpaid, it is paid; gone, the effect above unties it and a
  // new order is made; paid, that effect opens it
  const payNow = signedInHere && Boolean(user) && (orderId ? orderStatus === "PENDING_PAYMENT" : !updating);

  const guest = !session.isPending && !user;
  const price = (
    <div className="flex flex-col gap-3">
      <PriceSummary
        subtotal={toMoney(quoted?.subtotal) ?? total + (discount?.amount ?? 0)}
        // An order already made keeps the price it was placed at
        was={!orderId && pkg.compareAtPrice ? pkg.compareAtPrice * draft.quantity : null}
        discount={discount}
        total={total}
        updating={updating}
        code={code}
        coupon={quoted?.coupon ?? null}
        held={quoted?.firstPurchaseHeldBy ?? null}
        editable={!orderId}
        takesCode={!double}
        failed={quote.isError}
        onCode={(next) => setDraftCoupon(view.slug, next)}
      />
      {taken ? (
        <Alert
          size="sm"
          tone="warning"
          title={t(`doubleTaken.${taken.reason}`)}
          actions={
            <>
              {taken.order ? (
                <Link href={`/orders/${taken.order.id}`} className={noticeLink}>
                  {t("heldOpen")}
                </Link>
              ) : null}
              <Link href={productPath(view.kind, view.slug)} className={noticeLink}>
                {t("otherPackage")}
              </Link>
            </>
          }
        />
      ) : null}
    </div>
  );
  // More than one way to pay: picked before the button. One: its logos under it, as ever
  const several = paymentMethods.length > 1 || method === "JUST2PAY";
  const choice =
    several && method ? (
      <PaymentChoice methods={paymentMethods} value={method} onChange={setWantedMethod} disabled={paying} />
    ) : null;
  const methods = (
    <>
      {several ? null : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[14px] text-fg-muted">{t("methods")}</span>
          <PaymentLogos
            named
            names={{ vodafone: tn("vodafone"), instapay: tn("instapay"), orange: tn("orange") }}
            className="gap-3 text-fg-body"
            logoClassName="h-8"
          />
        </div>
      )}
      <p className="flex items-center justify-center gap-1.5 text-[13px] text-fg-muted">
        <LockIcon aria-hidden className="size-3.5" />
        {t(method === "JUST2PAY" ? "payNoteCard" : "payNote")}
      </p>
    </>
  );

  return (
    <div className="flex w-full flex-1 flex-col bg-page [&_input]:scroll-mb-24">
      {payNow ? (
        <PayOnce
          onPay={() => {
            setSignedInHere(false);
            // The form they just sent is above the notice on a phone
            if (taken) toast.error(t(`doubleTaken.${taken.reason}`));
            else if (seenTotal.current !== null && total > seenTotal.current)
              toast.info(t("totalChanged", { total: total.toLocaleString("en-US") }));
            else void pay();
          }}
        />
      ) : null}
      <div className="container-page grid gap-4 py-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-6 lg:py-10">
        <h1 className="font-heading text-[24px] font-extrabold text-fg-strong lg:col-span-2 lg:text-[32px]">
          {t("title")}
        </h1>

        {blocked ? (
          <Alert
            tone="warning"
            title={blocked}
            className="lg:col-span-2"
            actions={
              passwordGone ? (
                <Link href={productPath(view.kind, view.slug)} className={buttonVariants({ size: "sm" })}>
                  {t("change")}
                </Link>
              ) : undefined
            }
          />
        ) : null}

        {/* On phones the order comes first, then the account, then the total with the button */}
        <div className="flex min-w-0 flex-col gap-4 max-lg:order-1">
          {/* Your account */}
          <section aria-labelledby="co-account" className={cn(card, "flex flex-col gap-4")}>
            <CardHeader
              id="co-account"
              icon={DetailsIcon}
              title={guest ? t(tab === "login" ? "loginTitle" : "guestTitle") : t("account")}
              text={guest ? t(tab === "login" ? "loginText" : "guestText") : undefined}
            />
            {session.isPending ? (
              <div aria-busy className="h-[204px]" />
            ) : user ? (
              // The same fields as the form, already filled in. Name and phone are changed on the account page
              <div className="mx-auto w-full max-w-[480px]">
                <div className="flex flex-col gap-4 rounded-[18px] bg-field-panel p-4 sm:p-5">
                  {user.name ? (
                    <IconInput
                      icon={UserRoundIcon}
                      aria-label={ta("fields.name")}
                      dir="auto"
                      className="rtl:text-right"
                      value={user.name}
                      disabled
                    />
                  ) : null}
                  <IconInput
                    icon={MailIcon}
                    aria-label={ta("fields.email")}
                    dir="ltr"
                    className="rtl:text-right"
                    value={user.email}
                    disabled
                  />
                  {user.phone ? (
                    <PhoneInput
                      aria-label={ta("fields.phone")}
                      dialLabel={ta("fields.dial")}
                      value={localPhone(user.phone)}
                      disabled
                    />
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="mx-auto flex w-full max-w-[480px] flex-col gap-4">
                <Tabs value={tab} onValueChange={setTab}>
                  <TabsList aria-label={t("tabsLabel")}>
                    <TabsTrigger value="register" className="flex-1">
                      {t("tabs.register")}
                    </TabsTrigger>
                    <TabsTrigger value="login" className="flex-1">
                      {t("tabs.login")}
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="register" className="pt-4">
                    <div className="rounded-[18px] bg-field-panel p-4 sm:p-5">
                      <RegisterForm
                        next={here}
                        checkout={{ formId: "checkout-register", onPending: setFormPending, onSignedIn }}
                      />
                    </div>
                  </TabsContent>
                  <TabsContent value="login" className="pt-4">
                    <div className="rounded-[18px] bg-field-panel p-4 sm:p-5">
                      <LoginForm
                        next={here}
                        checkout={{ formId: "checkout-login", onPending: setFormPending, onSignedIn }}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </section>

          <section aria-labelledby="co-pay" className={cn(card, "flex flex-col gap-4 lg:hidden")}>
            <CardHeader id="co-pay" icon={PaymentIcon} title={t("payment")} />
            {price}
            {choice}
            {action("w-full")}
            {methods}
          </section>
        </div>

        {/* Your order, with the price and the button from lg (below it they are in the payment card) */}
        <aside aria-labelledby="co-order" className={cn(card, "flex flex-col gap-4 lg:sticky lg:top-4")}>
          <CardHeader id="co-order" icon={OrderIcon} title={t("yourOrder")} />

          <div className="flex flex-col">
            <div className="flex items-center gap-3.5 pb-4">
              {thumb ? (
                <OrderThumb src={thumb.src} gift={view.kind !== "TOPUP"} />
              ) : (
                <ArtPending ratio="1/1" name={view.name} className="w-16 flex-none rounded-[12px]" />
              )}
              <strong className="min-w-0 flex-1 text-[17px] text-fg-strong">
                <bdi>{view.name}</bdi>
              </strong>
              {/* The one way to change the order: the product page opens with this choice filled in */}
              <Link
                href={productPath(view.kind, view.slug)}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "flex-none")}
              >
                <PencilIcon aria-hidden />
                {t("change")}
              </Link>
            </div>

            <dl>
              <OrderRow label={t(view.kind === "STEAM_GAME" ? "edition" : "package")}>
                <bdi>{pkg.name}</bdi>
                {draft.quantity > 1 ? (
                  <>
                    {" "}
                    <bdi dir="ltr">× {draft.quantity}</bdi>
                  </>
                ) : null}
                {double && !pkg.units ? (
                  <span className="block text-[13px] font-medium text-fg-muted">{ts("doubleTwice")}</span>
                ) : null}
              </OrderRow>
              {double && pkg.units ? (
                <OrderRow label={ts("doubleGet")}>
                  <DoubleTotal units={pkg.units} name={pkg.name} />
                  <span className="mt-0.5 block text-[13px] font-medium text-fg-muted">
                    <DoubleEach units={pkg.units} />
                  </span>
                </OrderRow>
              ) : null}
              {region ? <OrderRow label={tp("regionTitle")}>{region}</OrderRow> : null}

              {/* The account it is delivered to: its name in the game first, when it was checked */}
              {draft.playerName ? (
                <OrderRow label={tp("id.accountName")}>
                  <bdi dir="auto" className="[overflow-wrap:anywhere]">
                    {draft.playerName}
                  </bdi>
                </OrderRow>
              ) : null}
              {accountRows.map((r) => (
                <OrderRow key={r.label} label={r.label}>
                  <bdi dir="ltr" className="break-all tabular-nums">
                    {r.value}
                  </bdi>
                </OrderRow>
              ))}
            </dl>
            {accountRows.length > 0 ? (
              <p className="text-[13px] text-fg-muted">
                {t(view.kind === "STEAM_GAME" ? "checkInvite" : "checkAccount")}
              </p>
            ) : null}
          </div>

          <div className="hidden flex-col gap-3.5 lg:flex">
            <div className="border-t border-divider pt-3.5">{price}</div>
            {choice}
            {action("w-full")}
            {methods}
          </div>
        </aside>
      </div>
    </div>
  );
}

const noticeLink = "text-[13px] font-bold text-accent-text underline underline-offset-3";

/** Pays as soon as it is on the page, once: the step after signing in with this page's form */
function PayOnce({ onPay }: { onPay: () => void }) {
  const done = React.useRef(false);
  React.useEffect(() => {
    if (done.current) return;
    done.current = true;
    onPay();
  }, [onPay]);
  return null;
}

/** The chosen package in today's product, or null when it is gone (or the choice was for another product) */
function findLine(view: ProductView | null, draft: PurchaseDraft | null | undefined) {
  if (!view || !draft || draft.slug !== view.slug) return null;
  for (const region of view.regions)
    for (const group of region.groups)
      for (const pkg of group.options)
        if (pkg.id === draft.packageId) return { pkg, region: view.regions.length > 1 ? region.name : null };
  return null;
}

/** The page before the saved choice is read: its title only, never grey boxes */
function CheckoutOpening({ title }: { title: string }) {
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <div className="container-page grid gap-4 py-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-6 lg:py-10">
        <h1 className="font-heading text-[24px] font-extrabold text-fg-strong lg:col-span-2 lg:text-[32px]">
          {title}
        </h1>
        <div aria-busy className="min-h-[60vh]" />
      </div>
    </div>
  );
}
