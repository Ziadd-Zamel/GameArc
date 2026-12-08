"use client";

import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { useLocale } from "next-intl";

export type TableRowActionsMenuProps = {
  children: React.ReactNode;
  "aria-label"?: string;
  align?: "start" | "center" | "end";
  triggerClassName?: string;
  contentClassName?: string;
};

export function TableRowActionsMenu({
  children,
  "aria-label": ariaLabel = "Row actions",
  align = "start",
  triggerClassName,
  contentClassName,
}: TableRowActionsMenuProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  return (
    // modal={false}: items open confirm dialogs; with two modal layers, deleting the row unmounts both
    // at once and Radix leaves `pointer-events: none` on <body>, freezing the page
    <DropdownMenu dir={isRtl ? "rtl" : "ltr"} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-md"
          className={cn(triggerClassName, "rounded-lg")}
          aria-label={ariaLabel}
        >
          <MoreHorizontal size={20} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        className={cn(
          "rounded-xl min-w-50 border-none p-3 bg-surface-raised shadow-md",
          contentClassName,
        )}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel };
