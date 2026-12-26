"use client";

import * as React from "react";
import { ShoppingBagIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { OrderThumb } from "@/components/features/order/order-thumb";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import {
  checkoutHref,
  endLeaving,
  isLeaving,
  parseDraft,
  readDraftText,
  subscribeDraft,
} from "@/lib/purchase/draft";

/*
 * "Continue your order": the way back for a customer who left the checkout (went back, logged in, reset the password):
 * the product's picture, its name and the package.
 * Shows on every store page while an unfinished order is saved, except product pages, the checkout, orders and the
 * sign-in pages (it would cover their button). It
 * floats above the tab bar on phones and in the bottom corner from md. Closing hides it until the next load; the order
 * stays saved.
 */
const HIDDEN_ON = [
  "/top-ups/",
  "/gift-cards/",
  "/gift-games/",
  "/checkout",
  "/orders",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export default function ResumeOrder() {
  const t = useTranslations("Store.checkout.resume");
  const pathname = usePathname();
  const raw = React.useSyncExternalStore(subscribeDraft, readDraftText, () => null);
  const leaving = React.useSyncExternalStore(subscribeDraft, isLeaving, () => false);
  React.useEffect(endLeaving, [pathname]);
  const [closed, setClosed] = React.useState<string | null>(null);

  const draft = parseDraft(raw);
  if (!draft || leaving || closed === raw || HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <aside
      aria-label={t("title")}
      className="fixed inset-x-2.5 bottom-[calc(74px+env(safe-area-inset-bottom))] z-30 flex items-center gap-2.5 rounded-[20px] bg-raised p-2.5 text-fg-strong shadow-[0_0_0_1px_var(--card-edge),0_14px_36px_-10px_rgb(11_31_61/0.4)] md:inset-x-auto md:start-6 md:bottom-6 md:w-[420px]"
    >
      {draft.image ? (
        <OrderThumb src={draft.image} className="h-[58px] rounded-[10px]" />
      ) : (
        <span
          aria-hidden
          className="grid size-[54px] flex-none place-items-center rounded-[14px] bg-accent-subtle text-accent-text"
        >
          <ShoppingBagIcon className="size-6" />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {draft.name ? (
          <strong className="truncate text-[15px] leading-[22px]">
            <bdi>{draft.name}</bdi>
          </strong>
        ) : null}
        <span className="truncate text-[12px] leading-[18px] font-bold text-accent-text">{t("title")}</span>
        {draft.packageName ? (
          <span className="truncate text-[13px] leading-[18px] text-fg-muted">
            <bdi>{draft.packageName}</bdi>
          </span>
        ) : null}
      </div>
      <Link href={checkoutHref(draft.slug)} className={buttonVariants({ size: "sm" })}>
        {t("action")}
      </Link>
      <Button variant="ghost" size="icon-sm" aria-label={t("close")} onClick={() => setClosed(raw)}>
        <XIcon aria-hidden />
      </Button>
    </aside>
  );
}
