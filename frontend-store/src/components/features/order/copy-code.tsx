"use client";

import * as React from "react";
import { cn } from "cn";
import { CheckIcon, CopyIcon } from "lucide-react";

/*
 * A gift card code, ready to copy: the whole box is one button (easy to hit on a phone), with the code on one side and
 * "Copy" on the other, which turns into "Copied" for a moment. Long codes wrap (at their dashes when they have them), they are never cut.
 */
function CopyCode({
  value,
  label,
  texts,
}: {
  value: string;
  /** What the code is, for screen readers ("Card codes 1") */
  label: string;
  texts: { copy: string; copied: string };
}) {
  const [done, setDone] = React.useState(false);
  React.useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [done]);

  const Icon = done ? CheckIcon : CopyIcon;
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard?.writeText(value).then(
          () => setDone(true),
          () => undefined,
        )
      }
      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border border-dashed border-line-control bg-field-panel p-2 ps-4 text-start transition-colors duration-(--duration-fast) outline-none hover:border-accent-solid focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
    >
      <span className="sr-only">{label}</span>
      <bdi
        dir="ltr"
        className="min-w-0 text-[15px] font-bold tracking-[0.02em] wrap-anywhere text-fg-strong tabular-nums sm:text-[17px] sm:tracking-[0.06em]"
      >
        {value}
      </bdi>
      <span
        aria-live="polite"
        className={cn(
          "flex h-10 min-w-[108px] flex-none items-center justify-center gap-1.5 rounded-[10px] px-3 text-[14px] font-bold [&>svg]:size-4",
          done ? "bg-success-subtle text-success-text" : "bg-lime text-navy",
        )}
      >
        <Icon aria-hidden />
        {done ? texts.copied : texts.copy}
      </span>
    </button>
  );
}

export { CopyCode };
