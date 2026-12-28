"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

/* Phones: the games' filters in a drawer, opened by the button beside the search (games-list, which fetches this later). */
export default function GamesFilterDrawer({
  open,
  onOpenChange,
  button,
  total,
  onClear,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gets the focus back when the drawer closes */
  button: React.RefObject<HTMLButtonElement | null>;
  total: number;
  /** Missing while nothing is chosen */
  onClear?: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("Store.giftGamesPage");
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        aria-describedby={undefined}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          button.current?.focus();
        }}
      >
        <SheetHeader closeLabel={t("list.close")}>
          <SheetTitle>{t("list.filters")}</SheetTitle>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-6 bg-field-panel">{children}</SheetBody>
        <SheetFooter>
          {onClear ? (
            <Button variant="outline" onClick={onClear}>
              {t("list.clear")}
            </Button>
          ) : null}
          <SheetClose asChild>
            <Button>{t("list.show", { n: total })}</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
