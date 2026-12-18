"use client";

import * as React from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/*
 * ResponsivePopover (from the old kit): a popover on wider screens, a bottom sheet on phones (under
 * 640px), with the same content. Use it for small pickers and details that would be cramped in a
 * floating panel on a phone. `title` heads the sheet (and labels the popover).
 */
const PHONE = "(max-width: 639px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

function useIsPhone() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}

function ResponsivePopover({
  trigger,
  title,
  description,
  closeLabel,
  open,
  onOpenChange,
  children,
}: {
  /** One element (a Button); it becomes the trigger. */
  trigger: React.ReactElement;
  title: string;
  description?: string;
  closeLabel: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const phone = useIsPhone();
  if (phone)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent side="bottom">
          <SheetHeader closeLabel={closeLabel}>
            <SheetTitle>{title}</SheetTitle>
            {description ? <SheetDescription>{description}</SheetDescription> : null}
          </SheetHeader>
          <SheetBody>{children}</SheetBody>
        </SheetContent>
      </Sheet>
    );
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent aria-label={title}>{children}</PopoverContent>
    </Popover>
  );
}

export { ResponsivePopover, useIsPhone };
