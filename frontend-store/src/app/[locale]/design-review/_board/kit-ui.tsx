import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** One component family: a surface with an anchor for the section navigation. */
export function Section({ id, title, children, className }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={cn("kit-section ds-surface min-w-0 p-5 sm:p-7", className)}>
      <h2 id={`${id}-h`} className="t-h4 m-0 mb-6">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** One component inside a family, separated by a hairline. */
export function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="kit-block">
      <h3 className="kit-block__title">{title}</h3>
      {children}
    </div>
  );
}

/** A small tag naming the variant or state shown below it. */
export function Tagged({ name, children, className }: { name: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <span className="ds-state-tag">{name}</span>
      {children}
    </div>
  );
}

export const grid2 = "grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-7 md:grid-cols-2";
export const grid3 = "grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-7 sm:grid-cols-2 xl:grid-cols-3";
export const grid4 = "grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-4";
