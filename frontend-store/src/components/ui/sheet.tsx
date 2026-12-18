"use client";

import * as React from "react";
import { cn } from "cn";
import { Dialog as SheetPrimitive } from "radix-ui";
import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/*
 * GameArc drawer and bottom sheet: the shadcn/ui Sheet restyled to the old kit.
 *  - side="end": a drawer from the end edge (left in Arabic), min(420px, 100vw-40px) wide, rounded on
 *    its open side. For filters, the cart, a menu.
 *  - side="bottom": a bottom sheet with a grab handle, at most min(85dvh, 640px) tall and 560px wide.
 *    For short choices on phones.
 * Anatomy: SheetHeader (title + close), SheetBody (scrolls), SheetFooter (buttons share the width).
 * Same focus rules as the dialog.
 */
type Side = "end" | "bottom";

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger({ ...props }: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose({ ...props }: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetPortal({ ...props }: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-(--z-overlay) bg-[rgb(7_16_32/0.5)] backdrop-blur-[3px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className,
      )}
      {...props}
    />
  );
}

const surface =
  "group/sheet flex flex-col bg-raised text-fg-strong outline-none shadow-[0_0_0_1px_rgb(11_31_61/0.06),0_32px_64px_-24px_rgb(11_31_61/0.42)] dark:shadow-[0_0_0_1px_var(--card-edge),0_32px_64px_-24px_rgb(0_0_0/0.7)]";

const shapes: Record<Side, string> = {
  end: "h-full w-[min(420px,calc(100vw-40px))] rounded-s-[24px]",
  bottom: "max-h-[min(85dvh,640px)] w-[min(100%,560px)] rounded-t-[24px] pt-2.5",
};

function Handle() {
  return (
    <span
      aria-hidden
      className="mx-auto mb-1 block h-1 w-10 flex-none rounded-full bg-[#c9d1dc] dark:bg-line-strong"
    />
  );
}

function SheetContent({
  className,
  children,
  side = "end",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & { side?: Side }) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          surface,
          shapes[side],
          "fixed z-(--z-overlay) duration-(--duration-slow) ease-[cubic-bezier(0.2,0.8,0.2,1)] data-open:animate-in data-closed:animate-out",
          side === "end" &&
            "inset-y-0 end-0 data-open:slide-in-from-left data-closed:slide-out-to-left ltr:data-open:slide-in-from-right ltr:data-closed:slide-out-to-right",
          side === "bottom" &&
            "inset-x-0 bottom-0 mx-auto data-open:slide-in-from-bottom data-closed:slide-out-to-bottom",
          className,
        )}
        {...props}
      >
        {side === "bottom" ? <Handle /> : null}
        {children}
      </SheetPrimitive.Content>
    </SheetPortal>
  );
}

/** Title row with the close button at the end. */
function SheetHeader({
  className,
  closeLabel,
  children,
  ...props
}: React.ComponentProps<"div"> & { closeLabel?: string }) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex flex-none items-center gap-3 border-b border-line-subtle px-5 py-3.5 group-data-[side=bottom]/sheet:border-b-0 group-data-[side=bottom]/sheet:pt-1.5 group-data-[side=bottom]/sheet:pb-1",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      {closeLabel ? (
        <SheetPrimitive.Close asChild>
          <Button variant="ghost" size="icon" aria-label={closeLabel} className="-me-2">
            <XIcon aria-hidden />
          </Button>
        </SheetPrimitive.Close>
      ) : null}
    </div>
  );
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-sans text-[18px] leading-[1.4] font-bold text-fg-strong", className)}
      {...props}
    />
  );
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-[14px] leading-[1.55] text-fg-muted", className)}
      {...props}
    />
  );
}

function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 text-[15px] leading-[1.7] text-fg-body",
        className,
      )}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "flex flex-none gap-2.5 border-t border-line-subtle px-5 pt-3.5 pb-[max(14px,env(safe-area-inset-bottom))] *:flex-1",
        className,
      )}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
};
