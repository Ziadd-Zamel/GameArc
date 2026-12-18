"use client";

import * as React from "react";
import { LockIcon, UserRoundIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { Amount } from "@/components/features/catalogue/price";
import { ArtFrame, ArtPending } from "@/components/features/catalogue/product-art";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useErrorMessage, useErrorToast, useLogout, usePlaceOrder, useSession } from "@/hooks";
import { Link, useRouter } from "@/i18n/navigation";
import { parseDraft, readDraftText, type PurchaseDraft } from "@/lib/purchase/draft";

import LoginForm from "../../(auth)/_components/login-form";
import RegisterForm from "../../(auth)/_components/register-form";
import type { ProductView } from "../../products/[slug]/_components/to-product-view";

/*
 * The checkout (Acwady's flow, GameArc's look):
 *  - Your order: the artwork, product, package × quantity and the account it goes to, with a link back to change it.
 *  - Your account: signed in → who is buying and a sign-out link; signed out → "New account" / "Log in" tabs with the
 *    store's own forms (sign-up asks for the emailed code). Either form brings the customer back here, signed in.
 *  - Payment summary (beside, on wide screens): packages × quantity, total, Pay now. Paying places the order
 *    (POST /orders, one idempotency key per attempt) and goes to Cashly; without a payment link, to the order's page.
 * Prices are today's from the API; the server prices the order again itself.
 */
const card = "rounded-[20px] bg-surface p-[clamp(16px,2.4vw,22px)] shadow-sm";
const h2 = "mb-3.5 font-heading text-[18px] font-bold text-fg-strong";

// The saved choice lives in sessionStorage: read it after hydration (undefined until then)
const subscribe = () => () => {};
function useDraft(): PurchaseDraft | null | undefined {
  const raw = React.useSyncExternalStore(subscribe, readDraftText, () => undefined);
  return React.useMemo(() => (raw === undefined ? undefined : parseDraft(raw)), [raw]);
}

export default function CheckoutView({
  view,
  ordersEnabled,
}: {
  view: ProductView | null;
  ordersEnabled: boolean;
}) {
  // Translation
  const t = useTranslations("Store.checkout");
  const tp = useTranslations("Store.product");

  // Who is buying, and what
  const session = useSession();
  const user = session.data ?? null;
  const draft = useDraft();
  const router = useRouter();
  const placeOrder = usePlaceOrder();
  const logout = useLogout();
  const { message } = useErrorMessage(placeOrder.error);
  // The API's answer is a toast, never a box in the summary
  useErrorToast(placeOrder.error, message);

  const line = findLine(view, draft);

  // Still reading the saved choice
  if (draft === undefined) return <CheckoutSkeleton title={t("title")} />;

  if (!view || !line || !draft) {
    return (
      <div className="flex w-full flex-1 flex-col bg-page">
        <div className="container-page py-10 lg:py-16">
          <CatalogueState
            illustration="products"
            title={t("emptyTitle")}
            description={t("emptyText")}
            action={
              <Link href="/shop" className={buttonVariants()}>
                {t("browse")}
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const { pkg, region } = line;
  const total = pkg.price * draft.quantity;
  const here = `/checkout?product=${encodeURIComponent(view.slug)}`;
  const gift = view.kind === "GIFT_CARD";
  const accountRows = view.fields
    .map((f) => ({ label: f.label || tp(`fields.${f.kind}`), value: draft.fields[f.kind] }))
    .filter((r): r is { label: string; value: string } => Boolean(r.value));

  const pay = () => {
    if (!user || !ordersEnabled || !pkg.inStock) return;
    placeOrder.mutate(
      {
        packageId: pkg.id,
        quantity: draft.quantity,
        fields: draft.fields,
        ...(draft.serverListId ? { serverListId: draft.serverListId } : {}),
      },
      {
        // The order page clears the saved choice (Cashly sends the customer back there)
        onSuccess: (order) => {
          if (!order.paymentUrl) router.push(`/orders/${order.id}`);
        },
      },
    );
  };

  const blocked = !ordersEnabled ? t("closed") : !pkg.inStock ? t("unavailable") : null;

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <div className="container-page grid gap-4 py-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6 lg:py-10">
        <h1 className="font-heading text-[24px] font-extrabold text-fg-strong lg:col-span-2 lg:text-[32px]">
          {t("title")}
        </h1>

        <div className="flex min-w-0 flex-col gap-4">
          {/* Your order */}
          <section aria-labelledby="co-order" className={card}>
            <div className="flex items-center justify-between gap-3">
              <h2 id="co-order" className={h2}>
                {t("yourOrder")}
              </h2>
              <Link
                href={`/products/${view.slug}`}
                className="mb-3.5 text-[14px] font-bold text-accent-text hover:underline"
              >
                {t("change")}
              </Link>
            </div>
            <div className="flex items-start gap-3.5">
              <span className="w-16 flex-none overflow-hidden rounded-[12px]">
                {view.art ? (
                  <ArtFrame art={view.art} ratio={gift ? "5/7" : "3/4"} sizes="64px" />
                ) : (
                  <ArtPending ratio={gift ? "5/7" : "3/4"} name={view.name} />
                )}
              </span>
              <div className="flex min-w-0 flex-col gap-1 text-[14px]">
                <strong dir="auto" className="text-[16px] text-fg-strong">
                  {view.name}
                </strong>
                <span dir="auto" className="font-bold text-fg-body">
                  {pkg.name}
                  {draft.quantity > 1 ? (
                    <>
                      {" "}
                      <bdi dir="ltr">× {draft.quantity}</bdi>
                    </>
                  ) : null}
                </span>
                {region ? <span className="text-fg-muted">{region}</span> : null}
                {accountRows.map((r) => (
                  <span key={r.label} className="text-fg-muted">
                    {r.label}:{" "}
                    <bdi dir="ltr" className="font-bold text-fg-strong">
                      {r.value}
                    </bdi>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Your account */}
          <section aria-labelledby="co-account" className={card}>
            <h2 id="co-account" className={h2}>
              {t("account")}
            </h2>
            {session.isPending ? (
              <Skeleton className="h-14 w-full rounded-[14px]" />
            ) : user ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden
                    className="grid size-11 flex-none place-items-center rounded-full bg-accent-subtle text-accent-text"
                  >
                    <UserRoundIcon className="size-5" />
                  </span>
                  <div className="flex min-w-0 flex-col text-[14px]">
                    <span className="text-fg-muted">{t("signedInAs")}</span>
                    <strong dir="auto" className="truncate text-fg-strong">
                      {user.name || user.email}
                    </strong>
                    {user.name ? (
                      <bdi dir="ltr" className="truncate text-[13px] text-fg-muted">
                        {user.email}
                      </bdi>
                    ) : null}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                  className="cursor-pointer text-[14px] font-bold text-accent-text hover:underline disabled:opacity-60"
                >
                  {t("notYou")}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div>
                  <p className="font-bold text-fg-strong">{t("guestTitle")}</p>
                  <p className="text-[14px] text-fg-muted">{t("guestText")}</p>
                </div>
                <Tabs defaultValue="register">
                  <TabsList aria-label={t("tabsLabel")}>
                    <TabsTrigger value="register">{t("tabs.register")}</TabsTrigger>
                    <TabsTrigger value="login">{t("tabs.login")}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="register" className="pt-4">
                    <div className="rounded-[18px] bg-field-panel p-4 sm:p-5">
                      <RegisterForm next={here} />
                    </div>
                  </TabsContent>
                  <TabsContent value="login" className="pt-4">
                    <div className="rounded-[18px] bg-field-panel p-4 sm:p-5">
                      <LoginForm next={here} />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </section>
        </div>

        {/* Payment summary */}
        <aside
          aria-labelledby="co-summary"
          className="flex flex-col gap-3.5 rounded-[20px] bg-surface p-5 shadow-md lg:sticky lg:top-4"
        >
          <h2 id="co-summary" className="font-heading text-[18px] font-bold text-fg-strong">
            {t("summary")}
          </h2>
          <dl className="flex flex-col gap-[9px] text-[14px]">
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">{t("subtotal", { n: draft.quantity })}</dt>
              <dd>
                <Amount value={total} size="sm" />
              </dd>
            </div>
          </dl>
          <div className="flex items-baseline justify-between gap-3 border-t border-divider pt-3.5 font-bold text-fg-strong">
            <span>{t("total")}</span>
            <Amount value={total} size="xl" />
          </div>
          {blocked ? <Alert tone="warning" title={blocked} /> : null}
          <Button
            size="lg"
            className="w-full"
            onClick={pay}
            disabled={!user || Boolean(blocked)}
            loading={placeOrder.isPending || placeOrder.isSuccess}
          >
            {placeOrder.isPending || placeOrder.isSuccess ? t("paying") : t("pay")}
          </Button>
          {!user && !session.isPending ? (
            <p className="text-center text-[13px] text-fg-muted">{t("payFirst")}</p>
          ) : null}
          <p className="flex items-center justify-center gap-1.5 text-[13px] text-fg-muted">
            <LockIcon aria-hidden className="size-3.5" />
            {t("payNote")}
          </p>
        </aside>
      </div>
    </div>
  );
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

function CheckoutSkeleton({ title }: { title: string }) {
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <div className="container-page grid gap-4 py-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6 lg:py-10">
        <h1 className="font-heading text-[24px] font-extrabold text-fg-strong lg:col-span-2 lg:text-[32px]">
          {title}
        </h1>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-36 rounded-[20px]" />
          <Skeleton className="h-64 rounded-[20px]" />
        </div>
        <Skeleton className="h-60 rounded-[20px]" />
      </div>
    </div>
  );
}
