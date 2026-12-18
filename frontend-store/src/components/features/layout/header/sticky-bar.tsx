"use client";

import * as React from "react";
import { createPortal } from "react-dom";

/*
 * The sticky copy of the header (as on Acwady): once the page has scrolled past 200px, a fixed navy bar slides in
 * from the top with the same logo and actions (no search field: the search icon opens the search sheet on phones,
 * and the page links row follows under it). It is inert while hidden.
 */
export default function StickyBar({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = React.useState(false);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target exists only after mount
    setMounted(true);
    const onScroll = () => setShown((window.scrollY || document.documentElement.scrollTop || 0) > 200);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-x-0 top-0 z-50 border-t-2 border-lime shadow-lg transition-transform duration-300 ease-out motion-reduce:transition-none"
      style={{ transform: shown ? "translateY(0)" : "translateY(-110%)" }}
      aria-hidden={!shown}
      inert={!shown ? true : undefined}
    >
      {children}
    </div>,
    document.body,
  );
}
