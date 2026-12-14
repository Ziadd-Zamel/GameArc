"use client";

import { Direction } from "radix-ui";
import { createContext, use, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Dir = "rtl" | "ltr";
const DirContext = createContext<Dir>("rtl");

/** Current interface direction, for components that portal outside the root (menus, dialogs). */
export const useDsDir = () => use(DirContext);

/**
 * Root of the design system: sets the interface direction once for the DOM, for Radix primitives and for portals.
 * Content direction (emails, numbers, IDs) is set separately on the elements that need it.
 */
export function DsRoot({ dir, lang, className, children }: { dir: Dir; lang: string; className?: string; children: ReactNode }) {
  return (
    <DirContext value={dir}>
      <Direction.Provider dir={dir}>
        <div dir={dir} lang={lang} className={cn("ds", className)}>
          {children}
        </div>
      </Direction.Provider>
    </DirContext>
  );
}

/** Wraps portalled content so it keeps the system's tokens and direction. */
export function DsPortalScope({ children, className }: { children: ReactNode; className?: string }) {
  const dir = useDsDir();
  return (
    <div dir={dir} className={cn("ds", className)}>
      {children}
    </div>
  );
}

/** Isolates a left-to-right value (email, phone, ID, URL, price in Latin digits) inside running text. */
export function Ltr({ children }: { children: ReactNode }) {
  return <bdi dir="ltr">{children}</bdi>;
}
