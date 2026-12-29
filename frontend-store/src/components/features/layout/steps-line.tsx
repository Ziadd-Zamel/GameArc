import type { ReactNode } from "react";

/** Three numbered steps joined by a line: one under another on phones, across from md (home, gift cards, gift games) */
export function StepsLine({ steps }: { steps: { icon: ReactNode; title: string; text: string }[] }) {
  return (
    <ol className="relative grid gap-4 md:grid-cols-3 md:gap-6">
      {/* The line joining the steps: down on phones, across from md */}
      <span
        aria-hidden
        className="absolute start-[27px] top-8 bottom-8 w-0.5 bg-[repeating-linear-gradient(to_bottom,var(--border-subtle)_0_6px,transparent_6px_12px)] md:start-[16%] md:end-[16%] md:top-[27px] md:bottom-auto md:h-0.5 md:w-auto md:bg-[repeating-linear-gradient(to_left,var(--border-subtle)_0_6px,transparent_6px_12px)]"
      />
      {steps.map((step, i) => (
        <li key={step.title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
          <span className="relative z-[1] inline-grid size-14 flex-none place-items-center rounded-[18px] bg-navy text-lime dark:bg-hover shadow-[0_10px_22px_-14px_rgb(11_31_61/0.7)] [&>svg]:size-6">
            {step.icon}
            <span className="absolute -top-2 -end-2 grid size-6 place-items-center rounded-full bg-lime text-[12px] font-extrabold text-navy ring-2 ring-surface dark:ring-raised">
              {i + 1}
            </span>
          </span>
          <div className="flex min-w-0 flex-col gap-1 pt-1 md:items-center md:pt-0">
            <h3 className="text-[16px] leading-snug font-bold text-fg-strong">{step.title}</h3>
            <p className="max-w-[22rem] text-[14px] leading-6 text-fg-muted">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
