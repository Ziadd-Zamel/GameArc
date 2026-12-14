import type { ReactNode } from "react";

/** One family on the showcase, with an anchor for the section navigation. */
export function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="kit-section ds-surface min-w-0 p-4 sm:p-7">
      <h2 id={`${id}-h`} className="t-h4 m-0">
        {title}
      </h2>
      {intro ? <p className="t-caption m-0 mt-2 max-w-[70ch]">{intro}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** One proposal or component inside a family, separated by a hairline. */
export function Block({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="kit-block min-w-0">
      <h3 className="kit-block__title">{title}</h3>
      {note ? <p className="t-caption m-0 -mt-2 mb-4 max-w-[70ch]">{note}</p> : null}
      {children}
    </div>
  );
}

/** Names the variant or state shown below it. */
export function Tagged({ name, children, className }: { name: string; children: ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 ${className ?? ""}`}>
      <span className="ds-state-tag">{name}</span>
      {children}
    </div>
  );
}

export const grid2 = "grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-7 md:grid-cols-2";
export const grid3 = "grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-7 sm:grid-cols-2 xl:grid-cols-3";
export const grid4 = "grid grid-cols-2 items-start gap-x-4 gap-y-7 md:grid-cols-4";
