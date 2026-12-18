"use client";

import * as React from "react";
import { cn } from "cn";
import { Dialog as DialogPrimitive } from "radix-ui";
import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/*
 * GameArc dialog: the shadcn/ui Dialog restyled to the old kit. One panel, four layouts:
 *  - standard: heading and description, actions at the end. Short messages and confirmations.
 *  - start: a tinted icon tile beside the heading. Information, warnings, confirmations with context.
 *  - centered: a haloed icon above a centred heading, equal-width actions. Outcomes (success, error).
 *  - structured: a header bar, a body (scrollable if needed) and a footer bar. Forms, longer content.
 * Sizes sm 380, md 480, lg 640, xl 860. Tones colour only the icon (and the halo): info, success,
 * warning, error, destructive, confirm. Below 480px the actions stack full width, primary on top.
 * `fullscreen` fills the screen below 640px. Focus moves in, Tab stays inside, Escape closes.
 */
type DialogSize = "sm" | "md" | "lg" | "xl";
type DialogLayout = "standard" | "start" | "centered" | "structured";
type DialogTone = "info" | "success" | "warning" | "error" | "destructive" | "confirm";

function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-(--z-overlay) bg-[rgb(7_16_32/0.5)] backdrop-blur-[3px] data-open:animate-in data-open:fade-in-0 data-open:duration-200 data-closed:animate-out data-closed:fade-out-0 data-closed:duration-150",
        className,
      )}
      {...props}
    />
  );
}

/** The panel's look. */
const panel = [
  "group/dlg relative flex w-[min(100%,var(--dlg-w))] max-h-[calc(100dvh-32px)] flex-col overflow-hidden rounded-[24px] bg-raised text-fg-strong outline-none",
  "shadow-[0_0_0_1px_rgb(11_31_61/0.06),0_2px_6px_rgb(11_31_61/0.06),0_32px_64px_-24px_rgb(11_31_61/0.42)] dark:shadow-[0_0_0_1px_var(--card-edge),0_32px_64px_-24px_rgb(0_0_0/0.7)]",
  "[--dlg-pad:24px] [--dlg-w:480px] data-[size=sm]:[--dlg-pad:22px] data-[size=sm]:[--dlg-w:380px] data-[size=lg]:[--dlg-w:640px] data-[size=xl]:[--dlg-w:860px] max-[479px]:[--dlg-pad:20px]",
  "[--tone-bg:#edf3fd] [--tone:var(--accent-solid)] dark:[--tone-bg:var(--accent-subtle)]",
  "data-[tone=success]:[--tone-bg:var(--success-subtle)] data-[tone=success]:[--tone:var(--success-text)]",
  "data-[tone=warning]:[--tone-bg:var(--warning-subtle)] data-[tone=warning]:[--tone:var(--warning-text)]",
  "data-[tone=error]:[--tone-bg:var(--danger-subtle)] data-[tone=error]:[--tone:var(--danger)] data-[tone=destructive]:[--tone-bg:var(--danger-subtle)] data-[tone=destructive]:[--tone:var(--danger)]",
  "data-[tone=confirm]:[--tone-bg:var(--lime)] data-[tone=confirm]:[--tone:var(--navy)]",
  "max-[639px]:data-fullscreen:h-dvh max-[639px]:data-fullscreen:max-h-none max-[639px]:data-fullscreen:w-full max-[639px]:data-fullscreen:rounded-none",
].join(" ");

type PanelProps = {
  size?: DialogSize;
  layout?: DialogLayout;
  tone?: DialogTone;
  fullscreen?: boolean;
  /** Shows the close button; its accessible name. */
  closeLabel?: string;
};

function CloseX({ label }: { label: string }) {
  return (
    <DialogPrimitive.Close asChild>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        data-slot="dialog-close-x"
        className="absolute end-3.5 top-3.5 z-10 group-data-[layout=structured]/dlg:top-[11px] group-data-media/dlg:bg-white/85"
      >
        <XIcon aria-hidden />
      </Button>
    </DialogPrimitive.Close>
  );
}

function DialogContent({
  className,
  children,
  size = "md",
  layout = "standard",
  tone,
  fullscreen,
  closeLabel,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & PanelProps) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <div
        className={cn(
          "pointer-events-none fixed inset-0 z-(--z-overlay) grid place-items-center p-4",
          fullscreen && "max-[639px]:p-0",
        )}
      >
        <DialogPrimitive.Content
          data-slot="dialog-content"
          data-size={size}
          data-layout={layout}
          data-tone={tone}
          data-fullscreen={fullscreen || undefined}
          className={cn(
            panel,
            "pointer-events-auto data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.97] data-open:slide-in-from-bottom-2.5 data-open:duration-220 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.98] data-closed:duration-150",
            className,
          )}
          {...props}
        >
          {children}
          {closeLabel ? <CloseX label={closeLabel} /> : null}
        </DialogPrimitive.Content>
      </div>
    </DialogPortal>
  );
}

/** Illustration band above the heading. */
function DialogMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-media"
      className={cn(
        "grid h-[168px] place-items-center overflow-hidden bg-[radial-gradient(120%_100%_at_50%_0%,#f1f6ff_0%,var(--accent-subtle)_100%)] *:max-h-[140px] *:w-auto",
        className,
      )}
      {...props}
    />
  );
}

/** Header row: the icon (start and centered layouts) and the heading. */
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex items-start gap-4 px-(--dlg-pad) pt-(--dlg-pad) group-has-[[data-slot=dialog-close-x]]/dlg:pe-16 group-has-[[data-slot=dialog-media]]/dlg:pt-5",
        "group-data-[layout=centered]/dlg:flex-col group-data-[layout=centered]/dlg:items-center group-data-[layout=centered]/dlg:gap-[18px] group-data-[layout=centered]/dlg:px-(--dlg-pad)! group-data-[layout=centered]/dlg:pt-[calc(var(--dlg-pad)+8px)] group-data-[layout=centered]/dlg:text-center",
        "group-data-[layout=structured]/dlg:items-center group-data-[layout=structured]/dlg:border-b group-data-[layout=structured]/dlg:border-line-subtle group-data-[layout=structured]/dlg:pt-[18px] group-data-[layout=structured]/dlg:pb-4",
        className,
      )}
      {...props}
    />
  );
}

/** Title and description column. */
function DialogHeading({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-heading"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1.5 group-data-[layout=centered]/dlg:items-center group-data-[layout=structured]/dlg:gap-0.5",
        className,
      )}
      {...props}
    />
  );
}

/** The tone's icon: a tinted rounded square (start) or a haloed circle (centered). */
function DialogIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dialog-icon"
      aria-hidden
      className={cn(
        "grid size-11 flex-none place-items-center rounded-[14px] bg-(--tone-bg) text-(--tone) [&>svg]:size-[22px] [&>svg]:stroke-2",
        "group-data-[layout=centered]/dlg:size-[60px] group-data-[layout=centered]/dlg:rounded-full group-data-[layout=centered]/dlg:shadow-[0_0_0_8px_color-mix(in_srgb,var(--tone-bg)_55%,transparent)] group-data-[layout=centered]/dlg:[&>svg]:size-7",
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-sans text-[20px] leading-[1.4] font-bold [overflow-wrap:anywhere] text-fg-strong group-data-[size=sm]/dlg:text-[17px] group-data-[layout=structured]/dlg:text-[17px]",
        "group-data-[layout=start]/dlg:flex group-data-[layout=start]/dlg:min-h-11 group-data-[layout=start]/dlg:items-center",
        className,
      )}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-[15px] leading-[1.7] text-fg-body group-data-[size=sm]/dlg:text-[14px] group-data-[size=sm]/dlg:leading-[1.65] group-data-[layout=centered]/dlg:max-w-[38ch] group-data-[layout=structured]/dlg:text-[14px] group-data-[layout=structured]/dlg:leading-[1.55]",
        className,
      )}
      {...props}
    />
  );
}

/** Body. `scroll` keeps the header and footer in place while the body scrolls. */
function DialogBody({ className, scroll, ...props }: React.ComponentProps<"div"> & { scroll?: boolean }) {
  return (
    <div
      data-slot="dialog-body"
      tabIndex={scroll ? 0 : undefined}
      className={cn(
        "min-h-0 px-(--dlg-pad) pt-4 text-[15px] leading-[1.7] text-fg-body outline-none",
        "group-data-[layout=start]/dlg:ps-[calc(var(--dlg-pad)+60px)] max-[479px]:group-data-[layout=start]/dlg:ps-(--dlg-pad) group-data-[layout=centered]/dlg:text-center group-data-[layout=structured]/dlg:py-5 group-data-[layout=structured]/dlg:text-fg-strong",
        "max-[639px]:group-data-fullscreen/dlg:flex-1 max-[639px]:group-data-fullscreen/dlg:overflow-y-auto",
        scroll &&
          "flex-[1_1_auto] overflow-y-auto overscroll-contain focus-visible:shadow-[inset_0_0_0_2px_var(--focus-ring)]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Actions at the end. `stretch` makes them equal width (centered dialogs). Put a quiet secondary link
 * first with `data-push` to send it to the far side. Below 480px they stack, primary on top.
 */
function DialogFooter({ className, stretch, ...props }: React.ComponentProps<"div"> & { stretch?: boolean }) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-wrap items-center justify-end gap-2.5 px-(--dlg-pad) pt-6 pb-(--dlg-pad) group-data-[size=sm]/dlg:pt-5 [&>[data-push]]:me-auto",
        "group-data-[layout=structured]/dlg:border-t group-data-[layout=structured]/dlg:border-line-subtle group-data-[layout=structured]/dlg:bg-[#fafbfd] group-data-[layout=structured]/dlg:py-3.5 dark:group-data-[layout=structured]/dlg:bg-surface",
        "max-[479px]:flex-col-reverse max-[479px]:items-stretch max-[479px]:*:w-full max-[479px]:[&>[data-push]]:me-0",
        stretch && "*:flex-[1_1_0]",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogHeading,
  DialogIcon,
  DialogMedia,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
