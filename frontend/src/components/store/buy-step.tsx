import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** One numbered step of the product page's buying flow (ID → pack → payment). */
export default function BuyStep({
  step,
  title,
  hint,
  children,
  className,
}: {
  step: number;
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl bg-surface-raised p-5 shadow-xs sm:p-6",
        className,
      )}
    >
      <header className="mb-5 flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-500 font-heading text-sm font-bold text-white">
          {step}
        </span>
        <div className="min-w-0">
          <h2 className="text-lg leading-tight font-bold text-strong">
            {title}
          </h2>
          {hint ? (
            <p className="mt-0.5 text-[13px] text-weaker">{hint}</p>
          ) : null}
        </div>
      </header>
      {children}
    </section>
  );
}
