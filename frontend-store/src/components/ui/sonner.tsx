"use client";

import * as React from "react";
import { AlertCircleIcon, AlertTriangleIcon, BellIcon, CheckIcon, InfoIcon, XIcon } from "lucide-react";
import { toast as sonner, Toaster as Sonner, type ExternalToast } from "sonner";

import { useIsPhone } from "@/components/ui/responsive-popover";
import { Spinner } from "@/components/ui/spinner";

/*
 * GameArc toasts: the shadcn/ui Sonner styled to the old kit. A compact white surface with a tinted
 * icon tile, one clear title, an optional short description, one action at the end and a small close.
 * Placement: the bottom corner at the end of the reading direction on wider screens (the stack grows
 * upward); the top of the screen on phones, clear of bottom bars and checkout buttons.
 * Toasts are for passing confirmations. Errors and loading stay until resolved or dismissed, and
 * anything the customer must act on also belongs on the page (an Alert): a toast is never the only
 * place an important error is shown. Hovering or focusing the stack pauses it.
 * Use `toast` from this file (not sonner's directly): it sets the old kit's durations.
 */
function Toaster({
  dir = "rtl",
  closeLabel,
  label,
}: {
  dir?: "rtl" | "ltr";
  closeLabel: string;
  label: string;
}) {
  const phone = useIsPhone();
  return (
    <Sonner
      dir={dir}
      position={phone ? "top-center" : dir === "rtl" ? "bottom-left" : "bottom-right"}
      visibleToasts={3}
      gap={8}
      offset={20}
      mobileOffset={10}
      containerAriaLabel={label}
      closeButton
      icons={{
        success: <CheckIcon />,
        info: <InfoIcon />,
        warning: <AlertTriangleIcon />,
        error: <AlertCircleIcon />,
        loading: <Spinner size="sm" className="border-2" />,
        close: <XIcon aria-hidden />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: closeLabel,
        classNames: {
          toast:
            "group/toast relative flex w-[min(400px,calc(100vw-20px))] items-center gap-3 overflow-hidden rounded-[16px] bg-raised py-2.5 ps-3 pe-2.5 font-sans text-fg-strong shadow-[0_0_0_1px_rgb(11_31_61/0.07),0_1px_2px_rgb(11_31_61/0.06),0_14px_32px_-12px_rgb(11_31_61/0.24)] has-[[data-description]]:items-start dark:shadow-[0_0_0_1px_var(--card-edge),0_14px_32px_-12px_rgb(0_0_0/0.6)] max-[639px]:w-full",
          icon: "grid size-9 flex-none place-items-center rounded-[12px] bg-control-disabled text-navy group-data-[type=success]/toast:bg-success-subtle group-data-[type=success]/toast:text-success-text group-data-[type=error]/toast:bg-danger-subtle group-data-[type=error]/toast:text-danger group-data-[type=warning]/toast:bg-warning-subtle group-data-[type=warning]/toast:text-warning-text group-data-[type=info]/toast:bg-accent-subtle group-data-[type=info]/toast:text-accent-solid group-data-[type=loading]/toast:bg-accent-subtle group-data-[type=loading]/toast:text-accent-solid dark:text-fg-strong [&>svg]:size-[18px] [&>svg]:stroke-[2.25]",
          content: "flex min-w-0 flex-1 flex-col gap-px py-px",
          title: "text-[15px] leading-[1.45] font-bold [overflow-wrap:anywhere]",
          description: "text-[14px] leading-[1.55] text-fg-body [overflow-wrap:anywhere]",
          actionButton:
            "inline-flex h-8 flex-none cursor-pointer items-center rounded-full bg-hover px-4 text-[14px] font-semibold text-fg-strong outline-none self-center hover:bg-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
          cancelButton:
            "inline-flex h-8 flex-none cursor-pointer items-center rounded-full px-3 text-[14px] font-semibold text-fg-body self-center hover:bg-hover",
          closeButton:
            "order-last relative grid size-7 flex-none cursor-pointer place-items-center self-center rounded-full text-fg-muted outline-none before:absolute before:-inset-1.5 hover:bg-hover hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-focus-ring [&>svg]:size-4",
        },
      }}
    />
  );
}

/** Time on screen: longer for longer text and for toasts with an action. */
const timed = (o?: ExternalToast) => ({ duration: o?.action ? 8000 : o?.description ? 6000 : 4500, ...o });

const toast = {
  success: (title: React.ReactNode, o?: ExternalToast) => sonner.success(title, timed(o)),
  info: (title: React.ReactNode, o?: ExternalToast) => sonner.info(title, timed(o)),
  warning: (title: React.ReactNode, o?: ExternalToast) => sonner.warning(title, timed(o)),
  /** A neutral notice (bell). */
  neutral: (title: React.ReactNode, o?: ExternalToast) => sonner(title, { icon: <BellIcon />, ...timed(o) }),
  /** Errors stay until dismissed. */
  error: (title: React.ReactNode, o?: ExternalToast) => sonner.error(title, { duration: Infinity, ...o }),
  /** Stays until updated (pass its id to success/error) or dismissed. */
  loading: (title: React.ReactNode, o?: ExternalToast) => sonner.loading(title, { duration: Infinity, ...o }),
  dismiss: sonner.dismiss,
  promise: sonner.promise,
};

export { Toaster, toast };
