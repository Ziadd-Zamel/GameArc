"use client";

import * as React from "react";
import { cn } from "cn";

/*
 * The sticky copy of the header (as on Acwady): once the page has scrolled past 200px, a fixed navy bar slides in
 * from the top with the same logo and actions (no search field: the search icon opens the search sheet on phones,
 * and the page links row follows under it). It is inert while hidden.
 * The "scrolled" class on <html> (the script in app/[locale]/layout.tsx) shows it, so a reload half way down a page
 * has it from the first paint; it slides only after that.
 */
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};
const isScrolled = () => document.documentElement.classList.contains("scrolled");

export default function StickyBar({ children }: { children: React.ReactNode }) {
  const shown = React.useSyncExternalStore(subscribe, isScrolled, () => false);
  const [slides, setSlides] = React.useState(false);
  React.useEffect(() => {
    const id = requestAnimationFrame(() => setSlides(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-0 top-0 z-50 -translate-y-[110%] border-t-2 border-lime shadow-lg scrolled:translate-y-0",
        slides && "transition-transform duration-300 ease-out motion-reduce:transition-none",
      )}
      aria-hidden={!shown}
      inert={!shown}
    >
      {children}
    </div>
  );
}
